import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas,Image} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter} from '../dist/engine.js';
import {arenaCatalog} from '../dist/arena-catalog.js';
import {drawStadiumSurface} from '../dist/trainer-stadium.js';
import {drawGameEnvironment} from '../dist/game-environment.js';
import {FLOOR_STYLES,PROP_KIT} from '../dist/game-environment-data.js';
const kit=new Image();kit.src=fs.readFileSync('dist/assets/overworld/emerald-kit.png');assert.equal(kit.width,512);assert(Object.keys(arenaCatalog).every(k=>FLOOR_STYLES[k]||k==='silver'));const cache=JSON.parse(fs.readFileSync('dist/pokemon.json','utf8')),keys=Object.keys(arenaCatalog),out=createCanvas(1620,Math.ceil(keys.length/6)*510),oc=out.getContext('2d');oc.fillStyle='#15212a';oc.fillRect(0,0,out.width,out.height);
for(const [i,key] of keys.entries()){
 const c=createCanvas(540,960),ctx=c.getContext('2d'),v={arena:key,images:{'game-kit':kit},trainerMode:true};drawStadiumSurface(ctx,v);assert(drawGameEnvironment(ctx,v));const same=createCanvas(540,960);drawStadiumSurface(same.getContext('2d'),v);drawGameEnvironment(same.getContext('2d'),v);assert(c.toBuffer('image/png').equals(same.toBuffer('image/png')),'Native terrain/prop placement is deterministic');assert(fs.existsSync('dist/assets/arenas/'+arenaCatalog[key].image+'.png'));
 const f=[25,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true,reserve:false,benched:false}));view.arena=key;view.mount(f);view.referenceDuel=true;view.cinematic=true;for(const p of f)p.hp=p.max;f[0].pos={x:220,y:453};f[1].pos={x:330,y:645};view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');view.clock=3;view.draw(1/60);assert(view.images['game-kit']?.width,'Runtime loads native kit');studio.renderCompositeFrame();const x=i%6*270,y=Math.floor(i/6)*510;oc.drawImage(studio.canvas.native,x,y+30,270,480);oc.fillStyle='#eddbb2';oc.font='bold 12px sans-serif';oc.fillText(arenaCatalog[key].label,x+8,y+21,254);
}
const pixels=createCanvas(512,448);pixels.getContext('2d').drawImage(kit,0,0);for(const [name,[x,y,w,h]] of Object.entries(PROP_KIT)){const d=pixels.getContext('2d').getImageData(x,y,w,h).data;let solid=0,clear=0;for(let i=3;i<d.length;i+=4){if(d[i])solid++;else clear++;}assert(solid>10&&clear>0,'Sourced prop has visible pixels and transparent surroundings: '+name);}
const noImage=createCanvas(540,960);assert.equal(drawGameEnvironment(noImage.getContext('2d'),{arena:'forest',images:{}}),false,'Missing tiles retain the existing visual fallback');
fs.writeFileSync('D:/pokemon-reference/game-environments-v56.png',out.toBuffer('image/png'));
console.log('PASS: all catalog arenas render with the native Emerald kit or dedicated Silver Summit surface, correct transparent props, repeatable placement, classic backgrounds/thumbnails, actual trainer/Studio rendering and image-load fallback.');
