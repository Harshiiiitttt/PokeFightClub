import {drawBattleOverlay} from './battle-overlay.js?v=116';
import {drawMatchPresentation} from './match-presentation.js?v=116';
import {drawInstantReplay} from './instant-replay.js?v=116';
import {chaptersText,captionsSRT} from './match-sharing.js?v=116';
function canvasCopy(source,width=540,height=960){const c=document.createElement('canvas');c.width=width;c.height=height;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(source,0,0,width,height);return c;}
export function saveDownload(name,type,text){const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return text;}
export function beginStudioMatch(studio){studio.highlights=[];studio.timelineStart=studio.view.noticeTime||0;studio.replayRing=[];studio.replayFrames=[];studio.replayFreezeAt=null;studio.lastReplayCapture=-Infinity;studio.posterFrames={};studio.posterCaptured={};studio.replayRenderer=null;studio.replayView=null;studio.replayOverlay=null;}
export function tickStudioExtras(studio){
 const v=studio.view;if(!v.trainerMode||v.instantReplay||v.editedOutro)return;const now=v.noticeTime||0;
 const introAge=v.matchIntro?v.presentationTime-v.matchIntro.start:0,outroAge=v.trainerOutro?v.presentationTime-v.trainerOutro.start:0;
 if(v.matchIntro&&introAge>1.6&&!studio.posterCaptured?.intro){capturePoster(studio,'intro');studio.posterCaptured??={};studio.posterCaptured.intro=true;}
 if(v.trainerOutro&&outroAge>3.8&&!studio.posterCaptured?.winner){capturePoster(studio,'winner');studio.posterCaptured??={};studio.posterCaptured.winner=true;}
 if(!v.animeOptions?.replay||!v.cinematic||v.ending||v.matchIntro||v.trainerOutro||now-(studio.lastReplayCapture??-Infinity)<1/30)return;
 studio.replayView??=Object.create(v);const copy=studio.replayView;Object.assign(copy,{trainerCutIn:null,instantReplay:null,trainerOutro:null,matchIntro:null,trainerResults:v.trainerResults,faintNotices:v.faintNotices});
 studio.replayOverlay??=document.createElement('canvas');if(studio.replayOverlay.width!==540)studio.replayOverlay.width=540;if(studio.replayOverlay.height!==960)studio.replayOverlay.height=960;drawBattleOverlay(studio.replayOverlay.getContext('2d'),copy);copy.overlayCanvas=studio.replayOverlay;
 studio.replayRenderer??=new studio.constructor(copy,studio.stage);studio.replayRenderer.renderCompositeFrame();studio.lastReplayCapture=now;studio.replayRing??=[];studio.replayRing.push({time:now,canvas:canvasCopy(studio.replayRenderer.canvas)});while(studio.replayRing.length>46)studio.replayRing.shift();
 if(studio.replayFreezeAt!=null&&now>=studio.replayFreezeAt){studio.replayFrames=studio.replayRing.filter(f=>f.time>=now-.85);studio.replayFreezeAt=null;}
}
export function freezeReplayImpact(studio){if(studio.view.animeOptions?.replay)studio.replayFreezeAt=(studio.view.noticeTime||0)+.2;}
export async function playFinalReplay(studio,{wait,valid,audio}){
 const v=studio.view;if(studio.replayFreezeAt!=null&&studio.replayRing?.length)studio.replayFrames=studio.replayRing.filter(f=>f.time>=(v.noticeTime||0)-.85);
 if(!v.animeOptions?.replay||!v.cinematic||!studio.replayFrames?.length)return false;
 const state={frames:studio.replayFrames.slice(),start:v.noticeTime,duration:1.5};v.instantReplay=state;v.phaseTransition=true;audio.duck?.(1800);studio.markHighlight('Final KO Replay','replay');
 try{await wait(1500);return valid();}finally{if(v.instantReplay===state){v.instantReplay=null;v.phaseTransition=false;}}
}
export function capturePoster(studio,kind){
 const v=studio.view;if(!v.fighters.length){studio.onStatus('Choose your teams first.');return null;}if(kind==='winner'&&!v.trainerOutro&&!studio.posterFrames?.winner){studio.onStatus('Finish a trainer battle to create the winner poster.');return null;}
 if(!v.matchIntro&&kind==='intro'){
  studio.renderCompositeFrame();const poster=canvasCopy(studio.canvas,1080,1920),c=poster.getContext('2d');c.setTransform(2,0,0,2,0,0);
  const copy=Object.create(v);copy.matchIntro={start:v.presentationTime-1.7,duration:3.4,names:[v.teamName(0),v.teamName(1)],arena:String(v.arena).toUpperCase(),format:'AUTOMATIC BATTLE',lineups:[0,1].map(t=>v.fighters.filter(p=>p.team===t).map(p=>p.id))};drawMatchPresentation(c,copy);studio.posterFrames??={};studio.posterFrames.intro=poster;return poster;
 }
 // A separate compositor avoids resizing the canvas currently being recorded.
 const posterRenderer=new studio.constructor(v,studio.stage);posterRenderer.canvas.width=1080;posterRenderer.canvas.height=1920;posterRenderer.ctx=posterRenderer.canvas.getContext('2d');posterRenderer.renderCompositeFrame();studio.posterFrames??={};studio.posterFrames[kind]=posterRenderer.canvas;return posterRenderer.canvas;
}
export function exportPoster(studio,kind){
 const canvas=studio.posterFrames?.[kind]||capturePoster(studio,kind);if(!canvas)return false;const url=canvas.toDataURL?.('image/png')||canvas.native?.toDataURL?.('image/png');if(!url)return false;
 const a=document.createElement('a');a.href=url;a.download=`PokeFightClub-${kind}-${Date.now()}.png`;a.click();studio.onStatus('Exported '+kind+' poster · 1080×1920 PNG');return true;
}
export function exportCaptions(studio){if(!studio.highlights.length){studio.onStatus('Play a battle to generate timed captions.');return null;}const text=captionsSRT(studio.highlights);saveDownload('PokeFightClub-captions.srt','application/x-subrip;charset=utf-8',text);return text;}
export async function copyChapters(studio,field){const text=chaptersText(studio.highlights);if(field)field.value=text;try{await navigator.clipboard.writeText(text);studio.onStatus('Copied match chapters.');}catch{field?.focus?.();field?.select?.();studio.onStatus('Match chapters are ready to copy below.');}return text;}
