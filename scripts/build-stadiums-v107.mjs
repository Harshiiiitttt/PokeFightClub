import fs from 'node:fs';
import {createCanvas,Image} from '@napi-rs/canvas';
import {STADIUM_VENUES,drawSteppedStands,drawSteppedCrowd,drawNewStadiumFloor} from '../dist/stadium-venues.js';
import {stadiumCourtPath} from '../dist/stadium-architecture.js';
const images={};for(const name of ['boy','lass','cooltrainer_m','cooltrainer_f','gentleman','sitting_boy','black_belt','beauty','rocker','sailor','picnicker','camper']){const file='dist/assets/npc/'+name+'.png';if(fs.existsSync(file)){const i=new Image();i.src=fs.readFileSync(file);images['npc-'+name]=i;}}
for(const id of Object.keys(STADIUM_VENUES)){const view={arena:id,images,clock:0,cinematic:false,_zoomNow:1,arenaReactions:[]},c=createCanvas(540,960),g=c.getContext('2d');const floor=createCanvas(540,960);drawNewStadiumFloor(floor.getContext('2d'),view);drawSteppedStands(g,view);g.save();stadiumCourtPath(g,id);g.clip();g.drawImage(floor,0,0);g.restore();drawSteppedCrowd(g,view);fs.writeFileSync('dist/assets/arenas/'+id+'.png',c.toBuffer('image/png'));const p=createCanvas(216,384);p.getContext('2d').drawImage(c,0,0,216,384);fs.writeFileSync('dist/assets/arenas/previews/'+id+'.png',p.toBuffer('image/png'));}
console.log('Built three stadium arena images and picker previews.');
