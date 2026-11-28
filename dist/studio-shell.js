import {trainerFor} from './trainer-rosters.js?v=116';

export function renderMatchupCards({view,trainerMode,names,teams},doc=document){
  const host=doc.getElementById('matchup-cards');if(!host)return;
  host.replaceChildren(...[0,1].map(side=>{
    const trainer=trainerMode?trainerFor(view,side):null;
    const card=doc.createElement('div');card.className='matchup-card side-'+side;
    const portrait=doc.createElement('div');portrait.className='matchup-portrait';
    if(trainer){const image=doc.createElement('img');image.src=`assets/trainers/${trainer.art}.png`;image.alt='';portrait.append(image);}
    else{const badge=doc.createElement('b');badge.textContent=side?'02':'01';portrait.append(badge);}
    const info=doc.createElement('div'),name=doc.createElement('strong'),region=doc.createElement('small'),count=doc.createElement('span');
    name.textContent=trainer?.name||names[side];region.textContent=trainer?trainer.region+' · TRAINER':'CUSTOM SQUAD';count.textContent=teams[side].length+' POKÉMON';info.append(region,name,count);card.append(portrait,info);return card;
  }));
}

export function showWinnerPortrait(view,winner,trainerMode,doc=document){
  const image=doc.getElementById('result-trainer');if(!image)return;
  image.hidden=!trainerMode||winner==null;
  if(!image.hidden){const trainer=trainerFor(view,winner);image.src=`assets/trainers/${trainer.art}.png`;image.alt=trainer.name;}
}

export function initStudioShell({studio,audio},doc=document){
  const $=s=>doc.querySelector(s),consolePanel=$('#record-console'),commentary=$('#commentary-panel');
  const wide=globalThis.matchMedia?.('(min-width:1101px)');
  const dock=()=>{
    const desktop=!!wide?.matches;
    (desktop?$('#record-console-dock'):$('#record-console-home'))?.append(consolePanel);
    (desktop?$('#commentary-dock'):$('.battle-column'))?.append(commentary);
  };
  dock();wide?.addEventListener?.('change',dock);
  const openStudio=()=>{$('#tab-studio')?.click();if(globalThis.matchMedia?.('(max-width:1000px)').matches&&!doc.body.classList.contains('settings-open'))$('#open-settings')?.click();};
  doc.querySelectorAll('[data-studio-action]').forEach(button=>button.addEventListener('click',()=>{
    const action=button.dataset.studioAction;
    if(action==='advanced')openStudio();
    else{ $('#'+action)?.click();if(action==='share-match')openStudio(); }
  }));
  $('#result-replay')?.addEventListener('click',()=>$('#replay')?.click());
  $('#result-record')?.addEventListener('click',()=>{if(studio.exporting){openStudio();return;}$('#auto-record').checked=true;$('#rematch')?.click();});
  // Add useful weather information to existing local arena thumbnails.
  doc.querySelectorAll('.arena-option').forEach(button=>{
    const badge=doc.createElement('small');badge.className='arena-condition';
    badge.textContent=(button.title||'').replace(/^✦\s*/,'').split(' · ')[0];button.append(badge);
    const update=()=>{const label=$('#arena-choice');if(label)label.textContent=button.querySelector('strong').textContent;};
    button.addEventListener('click',update);if(button.classList.contains('selected'))update();
  });
  let analyser,source,samples,lastSeconds=0,idleTimer;
  const update=()=>{
    const recording=studio.recording,exporting=studio.exporting;
    consolePanel?.classList.toggle('is-recording',recording);consolePanel?.classList.toggle('is-exporting',exporting);
    if(recording)lastSeconds=studio.timelineSeconds();
    const clock=$('#record-timer');if(clock)clock.textContent=`${String(Math.floor(lastSeconds/60)).padStart(2,'0')}:${String(Math.floor(lastSeconds%60)).padStart(2,'0')}`;
    const state=$('#record-state');const stateText=exporting?'Preparing MP4':recording?(studio.recordPauseTime!=null?'Recording paused':'Recording live'):studio.exportFailed?'Export needs retry':studio.lastExportUrl?'MP4 downloaded':'Ready to record';if(state&&state.textContent!==stateText)state.textContent=stateText;
    const quality=$('#record-quality'),format=$('#record-format-detail');if(format&&quality)format.textContent=quality.options[quality.selectedIndex]?.textContent||'Portrait video';
    const button=$('#record-video');if(button)button.dataset.state=recording?'recording':exporting?'exporting':'ready';
    const selectedArena=$('.arena-option.selected strong');if(selectedArena&&$('#arena-choice'))$('#arena-choice').textContent=selectedArena.textContent;
    let level=0,available=false;
    try{
      if(recording&&!analyser&&audio.recordContext?.createAnalyser&&audio.recordDestination?.stream){
        source=audio.recordContext.createMediaStreamSource(audio.recordDestination.stream);analyser=audio.recordContext.createAnalyser();analyser.fftSize=256;source.connect(analyser);samples=new Uint8Array(analyser.fftSize);
      }
      if(recording&&analyser){analyser.getByteTimeDomainData(samples);level=Math.sqrt(samples.reduce((sum,n)=>sum+((n-128)/128)**2,0)/samples.length);available=true;}
    }catch{}
    const meter=$('#audio-level');if(meter)meter.value=Math.min(1,level*3);
    const label=$('#audio-meter-label');if(label)label.textContent=available?(level>.001?Math.round(20*Math.log10(level))+' dB':'Silent'):recording?'Audio meter unavailable':'Starts with recording';
  };
  const timer=setInterval(update,250);timer?.unref?.();update();
  const activity=()=>{doc.body.classList.remove('viewer-idle');clearTimeout(idleTimer);idleTimer=setTimeout(()=>doc.body.classList.add('viewer-idle'),2600);idleTimer?.unref?.();};
  $('.theater')?.addEventListener('pointermove',activity);$('.theater')?.addEventListener('pointerdown',activity);$('.theater')?.addEventListener('focusin',activity);
  globalThis.addEventListener?.('pagehide',()=>{clearInterval(timer);clearTimeout(idleTimer);source?.disconnect();analyser?.disconnect();},{once:true});
  return{update,dock,destroy(){clearInterval(timer);clearTimeout(idleTimer);source?.disconnect();analyser?.disconnect();wide?.removeEventListener?.('change',dock);}};
}
