import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas,Image} from '@napi-rs/canvas';
import {trainerVisualExtent} from '../dist/trainer-scale.js';
import {drawLayeredFlood,floodLayers,floodTailAt,floodEdgeFade} from '../dist/flood-motion.js';
assert(trainerVisualExtent({id:723})>=53&&trainerVisualExtent({id:723})<60,'Dartrix gets a readable increase');
assert(trainerVisualExtent({id:724})>=76&&trainerVisualExtent({id:724})<85,'Decidueye gets a readable increase');
assert.equal(trainerVisualExtent({id:722}),30.9,'Rowlet itself keeps its established size');
for(const id of [723,724])assert.equal(trainerVisualExtent({id,team:0}),trainerVisualExtent({id,team:1}));
assert.equal(floodEdgeFade(186),0);assert.equal(floodEdgeFade(218),1);assert.equal(floodEdgeFade(864),0);
const ground=new Image();ground.src=fs.readFileSync('dist/assets/arenas/forest.png');const gallery=createCanvas(1080,1020),gc=gallery.getContext('2d');gc.fillStyle='#121e29';gc.fillRect(0,0,1080,1020);let index=0;
for(const direction of [1,-1])for(const muddy of [false,true])for(const t of [.3,.5]){
 const e={from:{x:180,y:430},to:{x:340,y:650},flowDirection:direction,waveSeed:1234,muddy},rear=Array.from({length:21},(_,i)=>floodTailAt(e,t,30+i*24));assert(Math.max(...rear)-Math.min(...rear)>15,'The rear edge is curved and irregular');
 const frame=createCanvas(540,960),c=frame.getContext('2d');drawLayeredFlood(c,e,t);const repeat=createCanvas(540,960);drawLayeredFlood(repeat.getContext('2d'),e,t);assert(frame.toBuffer('image/png').equals(repeat.toBuffer('image/png')),'Water contours are seeded, not jittering randomly');
 // A broad alpha discontinuity at the old straight tail would recreate the reported slab.
 const row=Math.round(floodLayers(e,t)[0].tail),jumps=[];if(row>190&&row<860)for(let x=60;x<480;x+=6){const p=c.getImageData(x,row-1,1,3).data;jumps.push(Math.abs(p[3]-p[11]));}assert(!jumps.length||jumps.reduce((n,v)=>n+v,0)/jumps.length<15,'No hard horizontal opacity jump across the wave tail');
 const complete=createCanvas(540,960),cc=complete.getContext('2d');cc.drawImage(ground,0,0);cc.drawImage(frame,0,0);const x=index%4*270,y=Math.floor(index/4)*510;gc.drawImage(complete,x,y+30,270,480);gc.fillStyle='#efd9ad';gc.font='bold 11px sans-serif';gc.fillText((muddy?'MUDDY WATER':'SURF')+(direction>0?' ↓':' ↑')+' · '+t,x+7,y+20);index++;
}
fs.writeFileSync('D:/pokemon-reference/surf-edges-v68.png',gallery.toBuffer('image/png'));
console.log('PASS: larger Dartrix/Decidueye with stable team-independent scale; irregular transparent Surf/Muddy Water tails, feathered arena edges, no broad horizontal cut and seeded contour stability in both directions.');
