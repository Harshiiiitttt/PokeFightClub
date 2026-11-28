import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {parseHTML} from 'linkedom';
const {document}=parseHTML(await fs.readFile('dist/index.html','utf8'));
globalThis.document=document;let now=0,queue=[];
globalThis.performance={now:()=>now};
globalThis.requestAnimationFrame=f=>queue.push(f);
globalThis.matchMedia=()=>({matches:false});
const referenceMode=process.argv.includes('--reference-intro');if(referenceMode)document.querySelector('#reference-intro').checked=true;
const megaMode=process.argv.includes('--mega'),editedMode=process.argv.includes('--edited-outro');
if(editedMode){document.querySelector('#outro-smoke').checked=true;document.querySelector('#outro-tease').checked=true;}
globalThis.localStorage={getItem:key=>megaMode&&key==='bt-reference-teams'?JSON.stringify([[6,94,384],[9,3,448]]):null,setItem:()=>{}};
globalThis.Image=class{set src(v){this._src=v}};
globalThis.Audio=class{play(){return Promise.resolve()}pause(){}};
globalThis.fetch=async url=>new Response(await fs.readFile('dist/'+url));
const gradient={addColorStop(){}};
const ctx=new Proxy({measureText:s=>({width:s.length*7}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(obj,key)=>key in obj?obj[key]:()=>{},set:(obj,key,v)=>{obj[key]=v;return true}});
for(const c of document.querySelectorAll('canvas'))c.getContext=()=>ctx;
document.querySelector('#mega').checked=megaMode;
const errors=[];const old=console.error;console.error=(...args)=>errors.push(args.join(' '));
await import('../dist/app.js');
for(let i=0;i<20&&!document.querySelector('.overhead-fighter');i++)await new Promise(r=>setImmediate(r));
assert.equal(errors.length,0,errors.join('\n'));
const mode=document.querySelector('#battle-mode');
assert.equal(mode.querySelector('option[selected]').value,'trainer-duel');
assert.equal(document.querySelectorAll('.team-slot').length,12);
// The checks below exercise the original Classic battle and its saved teams.
for(const option of mode.querySelectorAll('option'))option.toggleAttribute('selected',option.value==='classic');
mode.dispatchEvent(new document.defaultView.Event('change'));
document.querySelector('[data-arena="stadium"]').click();
assert.equal(document.querySelectorAll('.overhead-fighter').length,6);
assert.equal(document.querySelectorAll('.hud-mon').length,6);
assert.equal(document.querySelectorAll('.ready-lineups img').length,6,'Ready intro must show both selected lineups');
for(const img of document.querySelectorAll('.overhead-fighter img')){assert.equal(img.dataset.facing,img.parentElement.id.startsWith('1-')?'back':'front');assert.match(img.src,/classic\/(front|back)\/\d+\.png$/);}
async function frames(n){for(let i=0;i<n;i++){now+=16;const q=queue;queue=[];for(const f of q)f(now);await Promise.resolve()}}
await frames(5);
let completed=false;const first=document.querySelector('#start').onclick().then(()=>completed=true);
await frames(80);
document.querySelector('#pause').onclick();const before=document.querySelector('#turn').textContent,logs=document.querySelector('#log').textContent;await frames(100);assert.equal(document.querySelector('#turn').textContent,before);assert.equal(document.querySelector('#log').textContent,logs);document.querySelector('#pause').onclick();
for(let i=0;i<250&&!completed;i++)await frames(100);
assert(completed,'Battle did not complete');await first;
assert(!document.querySelector('#result').classList.contains('hidden'));
assert.match(document.querySelector('#result h2').textContent,/WINS|STALEMATE/);
console.log('Default matchup timing:',document.querySelector('#result-stats').textContent);
if(editedMode){assert(document.querySelector('#result-stats').textContent.includes('Victory through smoke'),'Smoke reveal was not reached');assert(!document.querySelector('#outro-smoke').disabled,'Outro controls stayed locked after completion');document.querySelector('#copy-chapters').click();await Promise.resolve();assert(document.querySelector('#chapter-output').value.includes('Next in the arena'),'Challenger tease was not reached');}
if(referenceMode)assert(document.querySelector('#result-stats').textContent.includes('Who will win?'),'Reference intro was not played');
const firstLog=document.querySelector('#log').textContent;
if(megaMode){assert(firstLog.includes('Mega Charizard X enters the battle!'));assert(firstLog.includes('Mega Blastoise enters the battle!'));}
completed=false;const replay=document.querySelector('#replay').onclick().then(()=>completed=true);
for(let i=0;i<250&&!completed;i++)await frames(100);
assert(completed,'Replay did not complete');await replay;assert.equal(document.querySelector('#log').textContent,firstLog,'Replay battle decisions changed');
document.querySelector('#clean').onclick();assert(document.body.classList.contains('clean-mode'));document.querySelector('#clean').onclick();assert(!document.body.classList.contains('clean-mode'));
document.querySelector('[data-arena="forest"]').onclick();assert.equal(document.querySelector('#arena-name').textContent,'DUSK FOREST');
const stopped=document.querySelector('#start').onclick();await frames(40);document.querySelector('#stop').onclick();await frames(200);await stopped;assert.equal(document.querySelectorAll('.overhead-fighter').length,6);assert(!document.querySelector('#start').disabled);
assert.equal(errors.length,0,errors.join('\n'));console.error=old;
console.log('PASS: interface initialization, six HUD entries, battle completion, pause/resume, identical replay, clean view, arena switching and mid-attack stop. Canvas and media are mocked; this is not visual browser QA.');
