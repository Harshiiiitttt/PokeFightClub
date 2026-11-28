import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {SMOKE_DURATION,TEASE_DURATION,CHALLENGERS,challengerFor,playSmokeReveal,playChallengerTease,drawEditedOutro} from '../dist/edited-outro.js';
import {playTrainerOutro} from '../dist/trainer-duel.js';
import {encodeMatchURL,decodeMatchURL} from '../dist/match-sharing.js';
import {drawBattleOverlay} from '../dist/battle-overlay.js';
const encoded=encodeMatchURL('http://localhost:4173/',{mode:'classic',teams:[[25],[94]],arena:'champion',seed:42,smoke:false,tease:true,challenger:'150'});const decoded=decodeMatchURL(encoded);assert.equal(decoded.smoke,false);assert.equal(decoded.tease,true);assert.equal(decoded.challenger,'150');assert.throws(()=>decodeMatchURL(encoded.replace('challenger=150','challenger=9999')));
const events=[],snapshots=[],health=view.fighters.map(p=>p.hp);
const audio={background(){},hush(){events.push('silence');},synth(name){events.push(name);},cry(id){events.push('cry:'+id);}};
const capture=(age,label)=>{
 view.presentationTime=view.editedOutro.start+age;view.draw(0);studio.renderCompositeFrame();
 const image=createCanvas(540,960);image.getContext('2d').drawImage(studio.canvas.native,0,0,540,960);snapshots.push({label,image});return image;
};
let elapsed=0,smokeSeen=false;
assert(await playSmokeReveal({view,audio,winner:0,valid:()=>true,wait:async ms=>{
 elapsed+=ms;for(let i=0;i<Math.ceil(ms/50);i++)view.draw(.05);
 if(view.editedOutro.heroes.length&&!smokeSeen){smokeSeen=true;assert(view.editedOutro.heroes.every(p=>p.art.width===192));capture(1.8,'SILHOUETTE');capture(3.15,'WINNER REVEAL');}
}}));
assert.equal(elapsed,SMOKE_DURATION);assert(smokeSeen);assert.equal(view.editedOutro,null);assert.deepEqual(view.fighters.map(p=>p.hp),health);
const pixels=canvas=>{const data=canvas.getContext('2d').getImageData(45,300,450,330).data;let colorful=0;for(let i=0;i<data.length;i+=4)if(Math.max(data[i],data[i+1],data[i+2])-Math.min(data[i],data[i+1],data[i+2])>55)colorful++;return colorful;};
assert(pixels(snapshots[1].image)>pixels(snapshots[0].image)+250,'Real winner colors emerge after silhouette');
const chosen=challengerFor(42,'auto',view.fighters);assert.deepEqual(challengerFor(42,'auto',view.fighters),chosen);assert.equal(challengerFor(1,'94').id,94);
for(const challenger of CHALLENGERS)assert(fs.existsSync(`dist/assets/audio/${challenger.id}.mp3`),'Bundled challenger cry');
elapsed=0;
assert(await playChallengerTease({view,audio,challenger:chosen,valid:()=>true,wait:async ms=>{
 elapsed+=ms;for(let i=0;i<Math.ceil(ms/50);i++)view.draw(.05);
 if(elapsed===650){capture(1.5,'NEXT CHALLENGER');capture(3.7,'CUT TO BLACK');}
}}));
assert.equal(elapsed,TEASE_DURATION);assert(events.includes('cry:'+chosen.id));assert.equal(view.editedOutro,null);assert.deepEqual(view.fighters.map(p=>p.hp),health);
const final=snapshots[3].image.getContext('2d').getImageData(0,0,540,960).data;for(let i=0;i<final.length;i+=4){assert.equal(final[i]+final[i+1]+final[i+2],0);assert.equal(final[i+3],255);}
// The shared overlay renders the same full-screen cut in recordings and live play.
const c=createCanvas(540,960),overlay=c.getContext('2d');view.editedOutro={kind:'tease',start:0,challenger:chosen,motion:false};view.presentationTime=1.5;assert(drawEditedOutro(overlay,view));overlay.clearRect(0,0,540,960);drawBattleOverlay(overlay,view);assert.equal(overlay.getImageData(10,10,1,1).data[3],255);
view.editedOutro=null;let calls=0;
assert.equal(await playChallengerTease({view,audio,challenger:chosen,valid:()=>false,wait:async()=>calls++}),false);assert.equal(calls,1);assert.equal(view.editedOutro,null);
assert.equal(await playSmokeReveal({view,audio,winner:0,valid:()=>false,wait:async()=>{}}),false);assert.equal(view.editedOutro,null);
const fake={fighters:[],presentationTime:0,moveLabels:new Map()};let called=0;assert(await playTrainerOutro({view:fake,audio:{...audio,sfx(){}},winner:0,valid:()=>true,wait:async ms=>fake.presentationTime+=ms/1000,reveal:async()=>{called++;assert(Math.abs(fake.presentationTime-2.6)<.001);fake.presentationTime+=4;return true;}}));assert.equal(called,1);assert(Math.abs(fake.presentationTime-11.8)<.001);assert.equal(fake.trainerOutro,null);
const sheet=createCanvas(2160,1010),sc=sheet.getContext('2d');sc.fillStyle='#10131a';sc.fillRect(0,0,2160,1010);snapshots.forEach(({image,label},i)=>{sc.drawImage(image,i*540,50);sc.fillStyle='#e5d2b3';sc.font='bold 16px sans-serif';sc.fillText(label,i*540+24,31);});fs.writeFileSync('D:/pokemon-reference/edited-outro-v36.png',sheet.toBuffer('image/png'));
console.log('PASS: actual sprite silhouette/color reveal, 4-second smoke, 3.8-second eyes-only teaser, seeded/manual challenger, bundled cry, opaque black ending, shared recording overlay, unchanged HP and cancellation cleanup.');
