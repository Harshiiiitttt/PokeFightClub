import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createCanvas,GlobalFonts,Image} from '@napi-rs/canvas';
import {REFERENCE_INTRO_DURATION,REFERENCE_INTRO_STEPS,referenceIntroBeat,playReferenceIntro,drawReferenceIntro} from '../dist/reference-intro.js';
import {BattleAudio} from '../dist/battle-audio.js';
import {encodeMatchURL,decodeMatchURL} from '../dist/match-sharing.js';

const probe=spawnSync('ffprobe',['-v','error','-show_entries','format=duration:stream=codec_type','-of','json','dist/assets/audio/reference-intro.mp3'],{encoding:'utf8',windowsHide:true});
assert.equal(probe.status,0,probe.stderr);const info=JSON.parse(probe.stdout);assert(info.streams.some(s=>s.codec_type==='audio'));assert(Math.abs(Number(info.format.duration)-6.6)<.1);
globalThis.Audio=class{constructor(src){this.src=src;this.volume=1;this.currentTime=0;this.playCount=0;}play(){this.playCount++;this.paused=false;return Promise.resolve();}pause(){this.paused=true;}};
const audio=new BattleAudio();audio.enabled=true;let routed=0;
audio.recordContext={destination:{},createMediaElementSource:()=>({connect(){routed++;}})};audio.recordDestination={};audio.recordNodes=new WeakMap();
const track=audio.pools.get('referenceIntro')[0];assert(track.src.includes('reference-intro.mp3'));
const view={presentationTime:0,cinematic:true,playbackSpeed:4},durations=[];
assert(await playReferenceIntro({view,audio,valid:()=>true,wait:async ms=>{
 durations.push(ms);assert(audio.active.has(track));assert.equal(audio.music.volume,.012);view.presentationTime+=ms/1000;
 if(durations.length===1){audio.pause(true);assert(track.paused);audio.pause(false);assert(!track.paused);}
}}));
assert.equal(durations.reduce((a,b)=>a+b,0),REFERENCE_INTRO_DURATION);assert.equal(track.currentTime,0);assert(track.paused);assert(!audio.active.has(track));assert.equal(audio.music.volume,audio.musicVolume);assert.equal(view.referenceIntro,null);assert.equal(view.phaseTransition,undefined);assert.equal(routed,2,'Source reaches both recording mix and speakers');
const count=track.playCount;audio.enabled=false;await playReferenceIntro({view,audio,valid:()=>true,wait:async()=>{}});assert.equal(track.playCount,count,'Mute suppresses reference audio');
audio.enabled=true;let calls=0;assert.equal(await playReferenceIntro({view,audio,valid:()=>false,wait:async()=>calls++}),false);assert.equal(calls,0);assert.equal(view.referenceIntro,null);assert(track.paused);
assert.equal(referenceIntroBeat(0).text,'FIGHT!');assert.equal(referenceIntroBeat(.65),null);
const shared=encodeMatchURL('http://localhost:4173/',{mode:'classic',teams:[[25],[94]],arena:'stadium',seed:42,referenceIntro:false});assert.equal(decodeMatchURL(shared).referenceIntro,false);
assert(GlobalFonts.registerFromPath('dist/assets/fonts/PressStart2P.ttf','BattlePixel'));
const arena=new Image();arena.src=fs.readFileSync('dist/assets/arenas/rocky.png');
const sheet=createCanvas(1620,960),sc=sheet.getContext('2d'),frames=[];
for(const [i,age] of [.05,.25,.5].entries()){
 const frame=createCanvas(540,960),c=frame.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(arena,0,0,540,960);view.referenceIntro={start:0,motion:true};view.presentationTime=age;
 drawReferenceIntro(c,view);frames.push(frame.toBuffer('image/png'));sc.drawImage(frame,i*540,0);
 const center=c.getImageData(40,420,1,1).data;assert(center[3]===255);
}
assert(new Set(frames.map(b=>b.toString('base64'))).size===3);
fs.writeFileSync('D:/pokemon-reference/reference-intro-v37.png',sheet.toBuffer('image/png'));
delete globalThis.Audio;
console.log('PASS: FIGHT-only opening title without 3-2-1 countdown or filler text, audio routing, mute, pause/resume, cancellation and opaque frames.');
