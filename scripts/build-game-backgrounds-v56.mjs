import fs from 'node:fs';
import {createCanvas,Image} from '@napi-rs/canvas';
import {arenaCatalog} from '../dist/arena-catalog.js';
import {drawStadiumSurface} from '../dist/trainer-stadium.js';
import {drawGameEnvironment} from '../dist/game-environment.js';
const kit=new Image();kit.src=fs.readFileSync('dist/assets/overworld/emerald-kit.png');
for(const [key,a] of Object.entries(arenaCatalog)){const canvas=createCanvas(540,960),c=canvas.getContext('2d'),view={arena:key,images:{'game-kit':kit},trainerMode:true};drawStadiumSurface(c,view);if(!drawGameEnvironment(c,view))throw Error('Missing kit style '+key);fs.writeFileSync('dist/assets/arenas/'+a.image+'.png',canvas.toBuffer('image/png'));}console.log('Rebuilt all '+Object.keys(arenaCatalog).length+' battlegrounds and picker thumbnails with the native environment kit.');
