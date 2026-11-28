import assert from 'node:assert/strict';
import fs from 'node:fs';
import {duelFormation} from '../dist/trainer-combat.js';
import {createFighter,movesFor,chooseAttack,moves} from '../dist/engine.js';
import {duelFieldFor} from '../dist/arena-layout.js';
import {arenaCatalog} from '../dist/arena-catalog.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json'));
function seeded(s){return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
let count=0;
for(const p of Object.values(cache)){
 const before=JSON.stringify(p),pool=movesFor(p);
 if(p.types.includes('fire')){assert(pool.some(m=>m.name==='flamethrower'),p.name+' needs Flamethrower');count++;}
 else assert(pool.every(m=>p.moves.includes(m.name)||m.name==='struggle'));
 assert.equal(JSON.stringify(p),before,'Selection must not mutate species data');assert.equal(new Set(pool.map(m=>m.name)).size,pool.length);
}
for(const id of [6,59,136,157,257,392,500,727,815]){
 if(!cache[id])continue;const a=createFighter(cache[id],0,0),b=createFighter(cache[9],1,0),rng=seeded(id);let flame=0,last='',seen=new Set();a.hp=b.hp=100000;
 for(let turn=0;turn<120;turn++){const action=chooseAttack([a,b],rng,{trainer:true});if(action.actor!==a)continue;seen.add(action.move.name);if(action.move.name==='flamethrower'){flame++;assert.notEqual(last,'flamethrower','Keep anti-repeat cooldown');}last=action.move.name;}
 assert(flame>=2,'Flamethrower is actually used by '+a.name);assert(seen.size>=3,'Keep attack variety');
}
for(const arena of Object.keys(arenaCatalog))for(const contact of [true,false]){
 const a={...createFighter(cache[25],0,0),trainerDuel:true,arena,pos:{x:410,y:610}},b={...createFighter(cache[9],1,0),trainerDuel:true,arena,pos:{x:445,y:700}},rng=seeded(41),field=duelFieldFor(a),cx=(field.left+field.right)/2,cy=(field.top+field.bottom)/2;
 const initial=Math.hypot((a.pos.x+b.pos.x)/2-cx,(a.pos.y+b.pos.y)/2-cy);let centerTime=0;
 for(let beat=0;beat<40;beat++){
  const before=JSON.stringify([a.pos,b.pos]),dx=b.pos.x-a.pos.x,dy=b.pos.y-a.pos.y,plan=duelFormation(a,b,rng,contact,beat,moves.find(m=>m.name===(contact?'tackle':'flamethrower')));
  assert.equal(JSON.stringify([a.pos,b.pos]),before,'Planning never teleports or moves a live fighter');
  assert(dx*(plan.target.x-plan.actor.x)+dy*(plan.target.y-plan.actor.y)>0,'Keep the fighters on their existing sides');
  a.pos=plan.actor;b.pos=plan.target;const d=Math.hypot((a.pos.x+b.pos.x)/2-cx,(a.pos.y+b.pos.y)/2-cy);if(beat>10&&d<90)centerTime++;
 }
 assert(Math.hypot((a.pos.x+b.pos.x)/2-cx,(a.pos.y+b.pos.y)/2-cy)<initial*.5);assert(centerTime>=24,'Most exchanges stay near midfield');
}
console.log('PASS: '+count+' Fire species retain Flamethrower without species mutation; sampled Fire teams use it with variety/cooldowns; gradual center bias across every arena preserves facing and has no live-position side effects.');
