import assert from 'node:assert/strict';
import {app,document,frames} from './test-trainer-duel.mjs';
import {decodeMatchURL} from '../dist/match-sharing.js';
const $=s=>document.querySelector(s);
globalThis.location={href:'http://localhost:4173/?mode=trainer&p1=red&p2=blue&seed=42&arena=autumn&referenceDuel=1&referenceIntro=0&smoke=0&tease=0&mega=0&evolve=0'};
await app.applySharedMatch();delete globalThis.location;app.resetPreview();assert(app.view.referenceDuel);assert.equal(app.view.arena,'autumn');assert($('#reference-duel').checked);
let done=false,guardSeen=false,mangaSeen=false,trackingSeen=false;const first=$('#start').onclick().then(()=>done=true);
for(let i=0;i<900&&!done;i++){
 await frames(45);assert($('#reference-duel').disabled||done);
 guardSeen||=app.view.referenceReadouts?.some(r=>r.text==='BLOCKED');mangaSeen||=!!app.view.mangaImpact;trackingSeen||=app.view.effects.some(e=>['reference-ranged','type-flight'].includes(e.kind)&&e.victim);
 for(const p of app.view.fighters)if(p.reserve)assert.equal(p.hp,p.max);
}
assert(done,'Reference duel must complete');await first;assert(!$('#reference-duel').disabled);assert(mangaSeen);assert(trackingSeen);
const log=$('#log').textContent;done=false;const replay=$('#replay').onclick().then(()=>done=true);for(let i=0;i<900&&!done;i++)await frames(45);assert(done);await replay;assert.equal($('#log').textContent,log,'Seeded guards and battle decisions must replay identically');
$('#share-match').click();await Promise.resolve();const shared=decodeMatchURL($('#share-output').value);assert(shared.referenceDuel);assert.equal(shared.arena,'autumn');
$('#preset-name').value='Autumn reference duel';$('#save-preset').click();$('#reference-duel').checked=false;$('#load-preset').click();assert($('#reference-duel').checked,'Saved matchup restores choreography');
app.configureModeUI('trainer-tag');const interrupted=$('#start').onclick();await frames(250);$('#stop').onclick();await frames(80);await interrupted;assert.equal(app.view.referenceReadouts.length,0);assert.equal(app.view.mangaImpact,null);assert.equal(app.view.fighters.filter(p=>!p.reserve).length,4);
app.configureModeUI('classic');assert(!app.view.trainerMode);assert.equal(app.view.referenceDuel,true,'The preference remains selected but is gated by trainerMode');
console.log('PASS: complete seeded reference duel, tracked effects and manga cuts, pristine reserves, deterministic replay, shared/saved Autumn settings, running lock, tag Stop cleanup and classic isolation.');
