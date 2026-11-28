import assert from 'node:assert/strict';
import {moves} from '../dist/engine.js';
import {REACTION_PROFILES,beginMoveStance,beginMoveRelease,beginHitReaction,updateMovePose} from '../dist/move-interaction.js';
assert.equal(Object.keys(REACTION_PROFILES).length,18);
for(const move of moves){
 const actor={hp:100,pos:{x:180,y:440}},target={hp:100,pos:{x:340,y:620}},view={trainerMode:true,cinematic:true,clock:0},attack={actor,target,move,mult:1,dodge:false};
 beginMoveStance(view,attack,200);view.clock=.1;updateMovePose(view,actor);updateMovePose(view,target);assert(actor.hitLean!==0&&target.hitLean!==0,'Both Pokémon anticipate '+move.name);assert(actor.reactY>=.97);
 beginMoveRelease(view,attack);view.clock+=.06;updateMovePose(view,actor);assert(actor.hitLean>0);
 beginHitReaction(view,attack);view.clock+=.05;updateMovePose(view,target);assert(target.movePose?.kind==='hit');assert(Math.abs(target.hitLean)<=10);assert(target.reactY>=.95&&target.reactX<=1.04);assert.equal(target.hp,100,'Presentation cannot change damage');
 view.clock+=1;updateMovePose(view,target);assert.equal(target.hitLean,0);assert.equal(target.reactY,1);assert.equal(target.movePose,null);
 for(const flags of [{dodge:true,mult:1},{dodge:false,mult:0}]){beginHitReaction(view,{...attack,...flags});assert.equal(target.movePose,null);}
 view.cinematic=false;beginMoveStance(view,attack,200);beginHitReaction(view,attack);updateMovePose(view,target);assert.equal(target.movePose,null);
}
console.log('PASS: all 205 moves / 18 types have bounded anticipation, release and hit reactions; original HP, truthful dodge/immunity, pose cleanup and reduced motion.');
