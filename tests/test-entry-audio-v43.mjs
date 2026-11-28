import assert from 'node:assert/strict';
import {app,document,frames} from './test-trainer-duel.mjs';
const $=s=>document.querySelector(s),audio=app.audioEngine,original=audio.cry,cries=[];
assert.equal($('#music-volume').value,'25');assert.equal(audio.musicVolume,.25);assert.equal($('#music-value').textContent,'25%');
globalThis.location={href:'http://localhost:4173/?mode=trainer&p1=red&p2=blue&seed=42&cinematic=1&referenceIntro=0&smoke=0&tease=0&mega=0&evolve=0'};
await app.applySharedMatch();delete globalThis.location;app.resetPreview();
audio.cry=(id)=>{const shown=app.view.fighters.some(p=>p.id===id&&p.el&&!p.entranceHidden&&!p.reserve&&!p.benched&&p.el.style.opacity!=='0');assert(shown,'Cry must belong to a currently released Pokémon');cries.push(id);};
try{
 const battle=$('#start').onclick();assert.equal(cries.length,0,'Starting the battle must not cry before send-out');await frames(180);assert(app.view.fighters.filter(p=>!p.reserve).every(p=>p.entranceHidden));assert.equal(cries.length,0,'VS intro must not play a hidden Pokémon cry');
 for(let i=0;i<15&&cries.length<2;i++)await frames(30);assert.equal(cries.length,2);assert.deepEqual(new Set(cries),new Set([25,18]));$('#stop').onclick();await frames(80);await battle;
 $('#music-volume').value='0';$('#music-volume').oninput({target:$('#music-volume')});assert.equal(audio.musicVolume,0);assert.equal($('#music-value').textContent,'0%');$('#music-volume').value='25';$('#music-volume').oninput({target:$('#music-volume')});assert.equal(audio.musicVolume,.25);
 console.log('PASS: no startup/hidden cry through the VS intro, one cry per visible initial send-out, 25% default music, working zero-volume slider and Stop cleanup.');
}finally{audio.cry=original;}
