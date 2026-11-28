export const REFERENCE_INTRO_STEPS=[
 {text:'FIGHT!',duration:650,color:'#ffd85a'}
];
export const REFERENCE_INTRO_DURATION=650;
export function referenceIntroBeat(age){
 let start=0;
 for(const [index,step] of REFERENCE_INTRO_STEPS.entries()){
  const end=start+step.duration/1000;
  if(age<end)return{...step,index,age:Math.max(0,age-start)};
  start=end;
 }
 return null;
}
export async function playReferenceIntro({view,audio,wait,valid}){
 if(!valid())return false;
 const state={start:view.presentationTime,motion:view.cinematic!==false};
 const previous=view.phaseTransition;view.referenceIntro=state;view.phaseTransition=false;view.notice=null;view.label=null;
 const track=audio.pools?.get('referenceIntro')?.[0];
 const audible=audio.enabled&&track;
 if(audible){track._referenceOwner=state;if(audio.music)audio.music.volume=Math.min(audio.music.volume,.012);audio.cue('referenceIntro',.55);audio.synth?.('studio_intro',.45);}
 try{
  for(const step of REFERENCE_INTRO_STEPS){
   if(!valid())return false;
   await wait(step.duration);if(!valid())return false;
  }
  return true;
 }finally{
  if(view.referenceIntro===state){view.referenceIntro=null;view.phaseTransition=previous;}
  if(audible&&track._referenceOwner===state){track._referenceOwner=null;track.pause();track.currentTime=0;audio.active?.delete(track);if(audio.music)audio.music.volume=audio.musicVolume*(audio.ducked?.22:1);}
 }
}
export function drawReferenceIntro(c,view){
 const state=view.referenceIntro;if(!state)return;
 const age=Math.max(0,view.presentationTime-state.start),beat=referenceIntroBeat(age);if(!beat)return;
 const dur=beat.duration/1000,q=Math.min(1,age/dur),moving=state.motion;
 const pop=moving?(q<.22?.65+(q/.22)*.55:Math.max(1,1.2-(q-.22)*.28)):1;
 const fade=moving&&q>.55?Math.max(0,(1-q)/.45):1;
 c.save();
 if(moving){
  const sweep=Math.min(1,q/.32),ink=Math.sin(Math.PI*sweep)*.34;
  const light=c.createLinearGradient(60,0,480,0);
  light.addColorStop(0,'#fff4c000');light.addColorStop(.5,'#ffde83');light.addColorStop(1,'#fff4c000');
  c.globalAlpha=ink;c.fillStyle=light;c.fillRect(270-232*sweep,471,464*sweep,5);
 }
 c.translate(270,475);c.scale(pop,pop);c.rotate(-.04);c.globalAlpha=fade;
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 c.font='italic 900 74px "Space Grotesk",Inter,sans-serif';
 c.shadowColor='#ffbe38';c.shadowBlur=moving?18:0;
 c.strokeStyle='#15111b';c.lineWidth=13;c.strokeText('FIGHT!',0,0);
 c.shadowBlur=0;
 const grad=c.createLinearGradient(0,-34,0,34);grad.addColorStop(0,'#fff6c4');grad.addColorStop(.5,'#ffcf4d');grad.addColorStop(1,'#d4831a');
 c.fillStyle=grad;c.fillText('FIGHT!',0,0);
 c.strokeStyle='#fffbe2';c.lineWidth=1.5;c.globalAlpha=fade*.65;c.strokeText('FIGHT!',0,-2);
 c.restore();
}
