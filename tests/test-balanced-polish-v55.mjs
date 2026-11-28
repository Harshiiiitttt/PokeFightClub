import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {view} from './test-trainer-native.mjs';
import {shakeProfile} from '../dist/combat-feel.js';
import {drawWildAmbient} from '../dist/wild-locations.js';
import {drawLivingArenaAmbient} from '../dist/living-arenas.js';
const alphaSum=c=>c.getContext('2d').getImageData(83,350,374,365).data.reduce((sum,n,i)=>i%4===3?sum+n:sum,0);
assert(shakeProfile(1).amplitude<=15&&shakeProfile(1).freeze<=.071);assert(shakeProfile(1).amplitude>shakeProfile(.27).amplitude*2);
const target=view.fighters.find(p=>p.el);const hp=target.hp;view.clock=10;view.effects=[];view.lastImpactAccent=-99;view.cinematic=true;view.shakeRemaining=0;view.impact(target,'#ffe9ad',1);assert.equal(view.effects.filter(e=>e.kind==='shockwave').length,1);assert(view.flash<=.085);view.clock=10.1;view.impact(target,'#ffe9ad',1);assert.equal(view.effects.filter(e=>e.kind==='shockwave').length,1,'Rapid hits share a major accent');view.clock=10.6;view.impact(target,'#ffe9ad',1);assert.equal(view.effects.filter(e=>e.kind==='shockwave').length,2);const strong=view.shake;view.impact(target,'#ffe9ad',.27);assert.equal(view.shake,strong,'A small follow-up cannot cancel a larger shake');assert.equal(target.hp,hp,'Presentation cannot alter HP');
for(const key of ['crossing','hollow','cinder','shipwreck','bamboo','sakura','harbor']){
 const normal=createCanvas(540,960),quiet=createCanvas(540,960);drawLivingArenaAmbient(normal.getContext('2d'),{arena:key,trainerMode:true,clock:4,cinematic:true});drawLivingArenaAmbient(quiet.getContext('2d'),{arena:key,trainerMode:true,clock:4,cinematic:true,duelBeamClash:{}});const a=alphaSum(normal),b=alphaSum(quiet);assert(a>0&&b>0&&b<a*.6,'Secondary ambience yields to attacks: '+key);
}
view.mount(view.fighters);assert.equal(view.lastImpactAccent,-99);assert.equal(view.lastBeamClashAt,-99);
console.log('PASS: bounded light/heavy impact hierarchy, shared accent cooldown, stronger-shake preservation, combat-focused ambience, unchanged HP and clean replay reset.');
