import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {parseHTML} from 'linkedom';
import {pathToFileURL} from 'node:url';
const {document}=parseHTML(await fs.readFile('dist/index.html','utf8'));globalThis.document=document;let now=0,queue=[];
globalThis.performance={now:()=>now};globalThis.requestAnimationFrame=f=>queue.push(f);globalThis.matchMedia=()=>({matches:false});globalThis.localStorage={getItem:()=>null,setItem(){}};
globalThis.Image=class{set src(v){this._src=v}};globalThis.Audio=class{play(){return Promise.resolve()}pause(){}};globalThis.fetch=async url=>new Response(await fs.readFile('dist/'+url));
const gradient={addColorStop(){}},ctx=new Proxy({measureText:s=>({width:s.length*7}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,getImageData:()=>({data:new Uint8ClampedArray(4)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true}});for(const c of document.querySelectorAll('canvas'))c.getContext=()=>ctx;
const root=pathToFileURL(process.cwd().replaceAll('\\','/')+'/dist/').href;let source=await fs.readFile('dist/app.js','utf8');source=source.replace(/from '\.\/([^']+)'/g,(_,p)=>`from '${root+p}'`);source+='\nexport {configureModeUI,view,audioEngine};';
const app=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));for(let i=0;i<40&&!document.querySelector('.overhead-fighter');i++)await new Promise(r=>setImmediate(r));
// This check exercises setup/audio events; pixel composition is covered by the native depth test.
app.view.draw=()=>{};
async function frames(n){for(let i=0;i<n;i++){now+=16;const pending=queue;queue=[];for(const f of pending)f(now);await Promise.resolve();}}
const $=s=>document.querySelector(s),audio=app.audioEngine;
app.configureModeUI('trainer-duel');
for(const arena of ['autumn','kalos-river','aurora-dome','ember-colosseum','storm-dome']){
 const button=$('.arena-option[data-arena="'+arena+'"]');button.click();assert.equal(app.view.arena,arena);audio.music.currentTime=72.5;audio.music.playbackRate=1.06;
 const battle=$('#start').onclick();await frames(45);assert.equal(app.view.arena,arena,'Start must keep the selected arena');assert.equal(audio.music.currentTime,0,'New battle restarts BGM');assert.equal(audio.music.playbackRate,1);
 $('#stop').onclick();await frames(80);await battle;assert.equal(app.view.arena,arena);
}
audio.music.currentTime=17;audio.pause(true);audio.pause(false);assert.equal(audio.music.currentTime,17,'Pause/resume must not restart BGM');
console.log('PASS: selected Autumn/River arenas survive Start and Stop; every new battle restarts BGM at zero/default speed; pause/resume preserves the track position.');
