import {title} from './engine.js?v=116';
export async function trainerRecallPause(view,team,next,wait,valid,from,kind='ko',departing=null){
 const state={team,next,departing,noRecall:!!departing?.ashRetreatDone,from:from?{...from}:null,kind,start:view.noticeTime??view.presentationTime};view.trainerRecall=state;
 try{await (view.waitForTrainer||wait)(1500);return valid();}
 finally{if(view.trainerRecall===state)view.trainerRecall=null;}
}
export function drawTrainerRecallCaption(c,view){
 if(!view.trainerMode||view.matchIntro||view.trainerOutro||view.editedOutro)return;
 const state=view.trainerRecall,send=view.effects?.findLast(e=>e.kind==='trainer-sendout'&&e.pokemon&&view.clock-e.start>=0&&view.clock-e.start<e.duration+.3);
 if(!state&&(!send||!view.duelBeat))return;
 const elapsed=state?(view.noticeTime??view.presentationTime)-state.start:view.clock-send.start;
 const text=state?.kind==='switch'&&elapsed<.8&&state.departing?`${title(state.departing.name)}, come back!`:`Go, ${title((state?.next||send.pokemon).name)}!`;
 c.save();c.textAlign='center';c.font='italic 800 20px "Space Grotesk",Inter,sans-serif';c.lineJoin='round';c.strokeStyle='#131c29';c.lineWidth=5;c.strokeText(text,270,738,410);c.fillStyle='#fff1cd';c.fillText(text,270,738,410);c.restore();
}
