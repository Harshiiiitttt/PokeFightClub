import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseHTML} from 'linkedom';
import {createCanvas} from '@napi-rs/canvas';
import {trainerRecallPause} from '../dist/trainer-recall.js';
import {drawOverworldArena} from '../dist/overworld-arena.js';
import {drawRosterBall} from '../dist/trainer-hud-art.js';
import {updateTrainerCamera} from '../dist/trainer-duel.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {BattleView} from '../dist/battle-view.js';
import {createFighter} from '../dist/engine.js';

// 1. Verify trainerRecallPause records kind ('ko' default vs 'switch')
{
 const next={reserve:true,hp:100};
 const v={noticeTime:1,waitForTrainer:async ms=>{assert.equal(ms,1500);assert.equal(v.trainerRecall.kind,'ko');}};
 assert(await trainerRecallPause(v,0,next,async()=>{},()=>true,{x:220,y:400}));
 assert.equal(v.trainerRecall,null);

 const vSw={noticeTime:2,waitForTrainer:async()=>{assert.equal(vSw.trainerRecall.kind,'switch');}};
 assert(await trainerRecallPause(vSw,1,next,async()=>{},()=>true,{x:300,y:580},'switch'));
 assert.equal(vSw.trainerRecall,null);
}

// 2. Verify KO Recall vs Tactical Switch visuals & gleaming Poké Ball in drawOverworldArena
{
 const canvas=createCanvas(540,960),c=canvas.getContext('2d');
 const baseView=()=>({
  trainerMode:true,cinematic:true,clock:5,presentationTime:5,noticeTime:5,
  images:{},fighters:[],effects:[],arenaReactions:[],
  teamName:t=>t?'BLUE':'RED'
 });

 // 120ms collapse/dim beat on KO recall (t = 0.06s)
 const vCollapse={...baseView(),trainerRecall:{team:0,next:{},from:{x:250,y:420},kind:'ko',start:4.94}};
 c.clearRect(0,0,540,960);drawOverworldArena(c,vCollapse);
 const collapseImg=canvas.toBuffer('image/png').toString('base64');

 // Slower crimson beam on KO recall (t = 0.40s)
 const vKoBeam={...baseView(),trainerRecall:{team:0,next:{},from:{x:250,y:420},kind:'ko',start:4.60}};
 c.clearRect(0,0,540,960);drawOverworldArena(c,vKoBeam);
 const koBeamImg=canvas.toBuffer('image/png').toString('base64');

 // Fast cyan/white beam on Tactical Switch (t = 0.20s)
 const vSwBeam={...baseView(),trainerRecall:{team:0,next:{},from:{x:250,y:420},kind:'switch',start:4.80}};
 c.clearRect(0,0,540,960);drawOverworldArena(c,vSwBeam);
 const swBeamImg=canvas.toBuffer('image/png').toString('base64');

 assert.notEqual(collapseImg,koBeamImg,'KO recall must show distinct 120ms collapse beat before beam');
 assert.notEqual(koBeamImg,swBeamImg,'Tactical switch cyan beam must differ visually from KO crimson beam');
}

// 3. Verify HUD Roster Ball incoming pulse
{
 const canvas=createCanvas(60,60),c=canvas.getContext('2d');
 c.clearRect(0,0,60,60);drawRosterBall(c,30,30,'ready',false,'#efb0a2',false,0);
 const normalBall=canvas.toBuffer('image/png').toString('base64');
 c.clearRect(0,0,60,60);drawRosterBall(c,30,30,'ready',false,'#efb0a2',true,0.4);
 const incomingBall=canvas.toBuffer('image/png').toString('base64');
 assert.notEqual(normalBall,incomingBall,'Incoming reserve Poké Ball must show a distinct pre-throw highlight');
}

// 4. Verify smooth camera hand-off during recall and send-out
{
 const v={
  trainerMode:true,cinematic:true,matchIntro:null,trainerOutro:null,
  clock:5,presentationTime:5,noticeTime:5,
  cameraZoom:1,cameraPanX:0,cameraPanY:0,
  effects:[],
  trainerRecall:{team:0,next:{},from:{x:210,y:380},kind:'ko',start:4.75}
 };
 updateTrainerCamera(v);
 assert(v.cameraZoom>1.04,`Expected smooth recall zoom > 1.04, got ${v.cameraZoom}`);
 assert(v.cameraPanX!==0||v.cameraPanY!==0,'Expected smooth camera pan during recall instead of snapping to 0,0');

 // Verify send-out ball tracking
 v.trainerRecall=null;
 v.effects=[{kind:'trainer-sendout',from:{x:176,y:258},to:{x:270,y:420},start:4.8,duration:0.43}];
 updateTrainerCamera(v);
 assert.equal(v.cameraZoom,1.08,'Expected camera to track Poké Ball send-out arc');
}

assert(updateTrainerCamera,'updateTrainerCamera');
{
 const {window}=parseHTML('<!doctype html><html><body><div id="stage"><canvas id="scenery"></canvas><canvas id="entrance-effects"></canvas><div id="fighters"></div><canvas id="effects"></canvas><canvas id="hud-overlay"></canvas><div id="hud-top"></div><div id="hud-bottom"></div></div></body></html>');
 globalThis.window=window;globalThis.document=window.document;globalThis.HTMLElement=window.HTMLElement;
 globalThis.HTMLCanvasElement=window.HTMLCanvasElement;globalThis.Image=class{set src(_){}};
 const stage=document.querySelector('#stage');
 for(const c of stage.querySelectorAll('canvas'))c.getContext=()=>createCanvas(540,960).getContext('2d');
 const cache=JSON.parse(fs.readFileSync('dist/pokemon.json','utf8'));
 const p0=createFighter(cache[25],0,0,{trainerDuel:true}),p1=createFighter(cache[6],1,0,{trainerDuel:true}),p2=createFighter(cache[9],1,1,{trainerDuel:true,reserve:true});
 const view=new BattleView(stage,()=>'');
 view.mount([p0,p1,p2]);
 view.duelBeat=2;p1.hp=10;
 const moves=[];let retiredDuringRecall=false,recallFromSeen=null;const origMove=view.move.bind(view);
 view.move=(p,to,dur,...rest)=>{if(p===p0&&view.trainerRecall){moves.push({to:{...to},dur,dist:Math.hypot(to.x-p.pos.x,to.y-p.pos.y)});assert(to.y<=515,'Team 0 survivor must stay and walk within its own top half ('+to.y+')');assert(dur>=800,'Survivor stroll must be a slow walk ('+dur+'ms), not a sprint');}origMove(p,to,dur,...rest);};
 const origRetire=view.retireFainted.bind(view);
 let stillVisibleMidRecall=false,silClassApplied=false,faintPos=null;
 view.retireFainted=p=>{if(p===p1&&view.trainerRecall){retiredDuringRecall=true;recallFromSeen={...view.trainerRecall.from};faintPos={...p1.pos};}origRetire(p);};
 view.waitForTrainer=ms=>new Promise(r=>{const steps=20,dt=ms/steps;(async()=>{for(let i=0;i<steps;i++){view.noticeTime=(view.noticeTime||0)+dt/1000;view.clock+=dt/1000;view.updateSprites();if(p1.retiredAt!==undefined&&view.clock-p1.retiredAt>.25&&view.clock-p1.retiredAt<.75&&p1.el){stillVisibleMidRecall||=Math.hypot(p1.pos.x-faintPos.x,p1.pos.y-faintPos.y)<1;silClassApplied||=p1.el.classList.contains('recalling-silhouette');}await new Promise(x=>setTimeout(x,1));}r();})();});
 view.spawnReinforcement=async next=>{next.reserve=false;};
 const wait=async ms=>{view.clock+=ms/1000;view.noticeTime=(view.noticeTime||0)+ms/1000;view.updateSprites();};
 const audio={sfx:()=>{},cue:()=>{},synth:()=>{},cry:()=>{}};
 await choreographTrainerExchange({actor:p0,target:p1,move:{name:'thunderbolt',type:'electric',power:90,category:'special',fx:'bolt'},damage:50,mult:2,crit:false,dodge:false},{view,audio,wait,valid:()=>true,rng:()=>0.9,log:()=>{}});
 assert(moves.length>=1,'Surviving Pokémon must walk around in its own half while the fainted Pokémon is recalled');
 assert(retiredDuringRecall,'Fainted Pokémon must remain visible until recall beam engages instead of disappearing beforehand');
 assert(stillVisibleMidRecall&&silClassApplied,'Fainted Pokémon must remain at its faint spot turning into a red silhouette during recall');
 assert.equal(p1.el,null,'Fainted Pokémon element is removed once full recall absorption ends');
 assert(recallFromSeen&&Math.abs(recallFromSeen.x-p1.pos.x)<5,'Recall beam target must match where the fainted Pokémon last stood');
}

console.log('PASS: KO vs tactical switch recall visuals, pre-throw Poké Ball & HUD pulse, smooth camera hand-off, and survivor repositioning.');
