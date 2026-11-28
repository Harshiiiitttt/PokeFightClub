import {drawWorldCanvas} from './world-scenery.js?v=116';
import {frontAttackers} from './attack-depth.js?v=116';
import {flightShadow} from './idle-flight.js?v=116';
import {tickStudioExtras} from './studio-extras.js?v=116';
import {drawBattleOverlay} from './battle-overlay.js?v=116';
export const RECORDING_PROFILES={fullhd:{width:1080,height:1920,fps:60,videoBitsPerSecond:24000000},compact:{width:540,height:960,fps:30,videoBitsPerSecond:8000000}};
import {trainerVisualScale} from './trainer-scale.js?v=116';
import {trainerSpriteRect} from './trainer-duel.js?v=116';
import {guardianSpriteRect,bossSpriteRect} from './guardian-presentation.js?v=116';
import {W, H} from './battle-view.js?v=116';
import {title} from './engine.js?v=116';

const CAPTURE_DB='pokefight-studio-captures',CAPTURE_CHUNKS='chunks',CAPTURE_META='meta';
function openCaptureDB(){
  const idb=globalThis.indexedDB;
  if(!idb)return Promise.resolve(null);
  return new Promise(resolve=>{
    try{
      const req=idb.open(CAPTURE_DB,1);
      req.onupgradeneeded=()=>{
        const db=req.result;
        if(!db.objectStoreNames.contains(CAPTURE_CHUNKS))db.createObjectStore(CAPTURE_CHUNKS,{autoIncrement:true});
        if(!db.objectStoreNames.contains(CAPTURE_META))db.createObjectStore(CAPTURE_META);
      };
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>resolve(null);
    }catch{resolve(null);}
  });
}

export class RecordingStudio {
  constructor(view, stage, onStatus = () => {}) {
    this.view = view;
    this.stage = stage;
    this.onStatus = onStatus;
    this.recording = false;this.exporting=false;this.exportFailed=false;this.quality='fullhd';
    this.autoRecord = false;
    this.chunks = [];
    this.framesRecorded = 0;
    this.highlights = [];
    this.recordStartedAt = 0;
    this.lastExportUrl = null;
    this.winnerSubtitle = 'THE DUST HAS SETTLED';
    this._persistQueue = Promise.resolve();
    this.canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    if (this.canvas) {
      this.canvas.width = W;
      this.canvas.height = H;
      this.ctx = this.canvas.getContext?.('2d') || null;
    }
  }

  _enqueuePersist(task){
    const run=this._persistQueue.then(task,task).catch(()=>{});
    this._persistQueue=run;
    return run;
  }

  _persistReset(meta){
    return this._enqueuePersist(async()=>{
      const db=await openCaptureDB();if(!db)return;
      try{
        await new Promise((resolve,reject)=>{
          const tx=db.transaction([CAPTURE_CHUNKS,CAPTURE_META],'readwrite');
          tx.objectStore(CAPTURE_CHUNKS).clear();
          tx.objectStore(CAPTURE_META).put(meta,'current');
          tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
        });
      }finally{db.close?.();}
    });
  }

  _persistChunk(chunk){
    return this._enqueuePersist(async()=>{
      const db=await openCaptureDB();if(!db)return;
      try{
        await new Promise((resolve,reject)=>{
          const tx=db.transaction([CAPTURE_CHUNKS],'readwrite');
          tx.objectStore(CAPTURE_CHUNKS).add(chunk);
          tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
        });
      }finally{db.close?.();}
    });
  }

  _persistMeta(){
    const meta={mimeType:this.captureMime||'video/webm',quality:this.quality,highlights:this.highlights.slice(),winnerSubtitle:this.winnerSubtitle,savedAt:Date.now()};
    return this._enqueuePersist(async()=>{
      const db=await openCaptureDB();if(!db)return;
      try{
        await new Promise((resolve,reject)=>{
          const tx=db.transaction([CAPTURE_META],'readwrite');
          tx.objectStore(CAPTURE_META).put(meta,'current');
          tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
        });
      }finally{db.close?.();}
    });
  }

  clearPersistedCapture(){
    return this._enqueuePersist(async()=>{
      const db=await openCaptureDB();if(!db)return;
      try{
        await new Promise((resolve,reject)=>{
          const tx=db.transaction([CAPTURE_CHUNKS,CAPTURE_META],'readwrite');
          tx.objectStore(CAPTURE_CHUNKS).clear();
          tx.objectStore(CAPTURE_META).delete('current');
          tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
        });
      }finally{db.close?.();}
    });
  }

  async restorePersistedCapture(){
    await this._persistQueue;
    const db=await openCaptureDB();if(!db)return false;
    try{
      const data=await new Promise(resolve=>{
        const tx=db.transaction([CAPTURE_CHUNKS,CAPTURE_META],'readonly');
        const cReq=tx.objectStore(CAPTURE_CHUNKS).getAll();
        const mReq=tx.objectStore(CAPTURE_META).get('current');
        tx.oncomplete=()=>resolve({chunks:cReq.result||[],meta:mReq.result||null});
        tx.onerror=()=>resolve(null);
      });
      if(!data?.chunks?.length)return false;
      const chunks=data.chunks.filter(c=>c&&c.size>0);
      const totalBytes=chunks.reduce((s,c)=>s+c.size,0);
      if(!totalBytes)return false;
      this.chunks=chunks;
      this.captureMime=data.meta?.mimeType||'video/webm';
      if(data.meta?.quality&&RECORDING_PROFILES[data.meta.quality])this.quality=data.meta.quality;
      if(Array.isArray(data.meta?.highlights))this.highlights=data.meta.highlights;
      if(data.meta?.winnerSubtitle)this.winnerSubtitle=data.meta.winnerSubtitle;
      this.exportFailed=true;
      const sizeMb=(totalBytes/(1024*1024)).toFixed(1);
      this.onStatus(`Restored saved recording (${sizeMb} MB) — click Retry MP4 to export.`);
      return true;
    }catch{return false;}
    finally{db.close?.();}
  }

  nowMilliseconds(){return globalThis.performance?.now?.()??Date.now();}
  timelineSeconds(){if(!this.recording)return Math.max(0,(this.view?.noticeTime??this.view?.presentationTime??0)-(this.timelineStart||0));const end=this.recordPauseTime??this.nowMilliseconds();return Math.max(0,(end-this.recordStartTime-(this.recordPausedMs||0))/1000);}
  setQuality(value){if(this.recording||this.exporting||!RECORDING_PROFILES[value])return false;this.quality=value;return true;}

  renderCompositeFrame() {
    if (!this.ctx || !this.view) return;
    const scale=(this.canvas.width||W)/W;
    let targetCanvas=this.canvas,c=this.ctx;
    if(typeof document!=='undefined'){
      this.workCanvas??=document.createElement('canvas');
      if(this.workCanvas.width!==this.canvas.width||this.workCanvas.height!==this.canvas.height){this.workCanvas.width=this.canvas.width;this.workCanvas.height=this.canvas.height;}
      const wctx=this.workCanvas.getContext?.('2d');
      if(wctx){targetCanvas=this.workCanvas;c=wctx;}
    }
    c.setTransform?.(scale,0,0,scale,0,0);c.imageSmoothingEnabled=false;
    c.clearRect(0, 0, W, H);if(this.view.trainerMode){c.fillStyle='#172532';c.fillRect(0,0,W,H);}
    c.save();
    const zoom=this.view._zoomNow||1;
    c.translate(W/2+(this.view.cameraShakeX||0)+(this.view._panXNow||0),H/2+(this.view._panNow||0)+(this.view.cameraShakeY||0));c.scale(zoom,zoom);c.translate(-W/2,-H/2);
    if(this.view.trainerMode&&this.view.worldScenery&&this.view.worldScenery.style.display!=='none')drawWorldCanvas(c,this.view.worldScenery,this.view);else if(this.view.scenery)c.drawImage(this.view.scenery,0,0,W,H);
    if(this.view.entranceCanvas)drawWorldCanvas(c,this.view.entranceCanvas,this.view);
    const active = [...(this.view.fighters || [])]
      .filter(p => p.el && !p.reserve && !p.benched && !p.entranceHidden && !p.burrowing && !p.flyingHigh)
      .sort((a, b) => (a.pos?.y || 0) - (b.pos?.y || 0));
    const front=frontAttackers(this.view);
    for(const topPass of [false,true]){
    if(topPass&&this.view.canvas)drawWorldCanvas(c,this.view.canvas,this.view);
    for (const p of active) {
      if(front.has(p)!==topPass)continue;
      const spriteCanvas = p.el.querySelector('canvas');
      c.save();
      const recalling=p.retiredAt!==undefined||p.switchedOutAt!==undefined;
      const recallAge = p.switchedOutAt!==undefined ? this.view.clock-p.switchedOutAt : p.retiredAt !== undefined ? (this.view.noticeTime > (p.retiredNoticeAt || 0) ? this.view.noticeTime - p.retiredNoticeAt : this.view.clock - p.retiredAt) : 0;
      const rq = recalling ? Math.min(1, Math.max(0, recallAge / 0.78)) : 0;
      const alpha = recalling ? (rq < 0.68 ? 1 : Math.max(0, 1 - (rq - 0.68) / 0.32)) : (p.hp <= 0 && !p.ashFaintPending && this.view.clock >= (p.faintAt || 0) ? 0.55 : 1);
      const lift = p.aerialLift || 0, shadow = flightShadow(p), shScale = shadow.scale;
      c.save();
      c.globalAlpha = alpha * (p.reactionShot ? .14 : 1) * (p.outroDimmed ? .3 : 1) * shadow.opacity;
      c.fillStyle = p.surfLift>.1?'rgba(0,0,0,0)':'#17182466';
      c.beginPath();
      c.ellipse(p.pos.x, p.pos.y + (p.trainerDuel?28*trainerVisualScale(p):18), (p.isBoss ? 36 : p.trainerDuel?22*trainerVisualScale(p):22)*shScale, (p.isBoss ? 11 : p.trainerDuel?7*trainerVisualScale(p):7)*shScale, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
      c.globalAlpha = alpha*(p.reactionShot?.14:1)*(p.outroDimmed?.3:1);
      if(this.view.clock<(p.hitUntil||0))c.filter='brightness(1.7)';else if(p.hp<=0&&!p.ashFaintPending&&this.view.clock>=(p.faintAt||0))c.filter='saturate(.45)';
      if (spriteCanvas && spriteCanvas.width > 0) {
        const scale = p.isBoss ? 1.35 : p.id === 890 ? 1.2 : 1;
        const bw = 128 * scale, bh = 148 * scale;
        if(p.trainerDuel){
         const r=trainerSpriteRect(p),faintTilt=(p.hp<=0&&!p.ashFaintPending&&this.view.clock>=(p.faintAt||0))?72:0,tilt=(p.lean||0)+(p.surfLean||0)+(p.clashLean||0)+(p.hitLean||0)+faintTilt,shrink=recalling?(rq<.3?1:Math.max(.16,1-(rq-.3)/.7*.84)):1;
         const cx=r.x+r.width/2,cy=r.y+r.height*.56;
         if(tilt||shrink!==1||p.reactX!==1||p.reactY!==1){c.translate(cx,cy);if(tilt)c.rotate(tilt*Math.PI/180);if(shrink!==1)c.scale(shrink,shrink);if(p.reactX&&p.reactY)c.scale(p.reactX,p.reactY);c.translate(-cx,-cy);}
         if(recalling){
          const tint=Math.min(1,rq/.18);
          if(tint<1){c.drawImage(spriteCanvas,r.x,r.y,r.width,r.height);}
          const sil=(this._recallSilCache??=new WeakMap());let red=sil.get(spriteCanvas);
          if(!red||red.width!==spriteCanvas.width){red=Object.assign(document.createElement('canvas'),{width:spriteCanvas.width,height:spriteCanvas.height});const sc=red.getContext?.('2d');if(sc){sc.drawImage(spriteCanvas,0,0);sc.globalCompositeOperation='source-in';sc.fillStyle='#ff2c56';sc.fillRect(0,0,red.width,red.height);}sil.set(spriteCanvas,red);}
          c.save();c.globalAlpha=alpha*tint;c.drawImage(red,r.x,r.y,r.width,r.height);c.restore();
         }else c.drawImage(spriteCanvas,r.x,r.y,r.width,r.height);
        }else if(p.isGuardian||p.isBoss||p.outroHero){const r=p.isBoss?bossSpriteRect(p):guardianSpriteRect(p);if(p.silhouette)c.filter='brightness(0)';else if(p.outroInjured)c.filter='saturate(.8) brightness(.93)';c.drawImage(spriteCanvas,r.x,r.y,r.width,r.height);}else c.drawImage(spriteCanvas, p.pos.x - bw / 2, p.pos.y - bh * 0.62, bw, bh);
      }
      c.restore();
    }
    }
    c.restore();
    c.save();c.globalAlpha=this.view.hudOpacity??1;
    const raidHud=this.stage?.classList.contains('raid-hud-edges');
    if(!this.view.trainerMode){this.drawCompositeHUD(c, 0, raidHud?30:82);this.drawCompositeHUD(c, 1, raidHud?884:790);}
    c.restore();
    // Capture the displayed overlay frame; do not evaluate cutscenes/HUD a second time.
    if(scale>1&&typeof document!=='undefined'){
      this.exportOverlay??=document.createElement('canvas');if(this.exportOverlay.width!==this.canvas.width||this.exportOverlay.height!==this.canvas.height){this.exportOverlay.width=this.canvas.width;this.exportOverlay.height=this.canvas.height;}
      const overlay=this.exportOverlay.getContext('2d');overlay.setTransform(1,0,0,1,0,0);overlay.clearRect(0,0,this.exportOverlay.width,this.exportOverlay.height);overlay.imageSmoothingEnabled=false;
      if(this.view.overlayCanvas)overlay.drawImage(this.view.overlayCanvas,0,0,this.exportOverlay.width,this.exportOverlay.height);c.drawImage(this.exportOverlay,0,0,W,H);
    }else if(this.view.overlayCanvas)c.drawImage(this.view.overlayCanvas,0,0,W,H);
    const resultEl = this.stage?.querySelector('#result');
    if (resultEl && !resultEl.classList.contains('hidden')) {
      c.save();
      c.fillStyle = '#121724e8';
      c.fillRect(0, 310, W, 320);
      c.strokeStyle = '#e5c36a';
      c.lineWidth = 2;
      c.strokeRect(24, 326, W - 48, 288);
      c.textAlign = 'center';
      c.fillStyle = '#b6ed91';
      c.font = 'bold 12px monospace';
      c.fillText(this.winnerSubtitle || 'THE DUST HAS SETTLED', W / 2, 375);
      c.fillStyle = '#ffffff';
      c.font = 'bold 26px monospace';
      c.fillText(resultEl.querySelector('h2')?.textContent || 'VICTORY', W / 2, 430);
      c.fillStyle = '#d5e0ec';
      c.font = '14px monospace';
      c.fillText(resultEl.querySelector('p')?.textContent || '', W / 2, 480, W - 90);
      c.fillStyle = '#9fb0c4';
      c.font = '11px monospace';
      c.fillText(resultEl.querySelector('#result-stats')?.textContent || '', W / 2, 535);
      c.restore();
    }
    if(targetCanvas!==this.canvas){
      this.ctx.setTransform?.(1,0,0,1,0,0);this.ctx.imageSmoothingEnabled=false;
      this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);
      this.ctx.drawImage(targetCanvas,0,0,this.canvas.width,this.canvas.height);
    }
    this.captureStream?.getVideoTracks?.()[0]?.requestFrame?.();
    this.framesRecorded++;
  }

  drawCompositeHUD(c, team, topY) {
    const teamFighters = (this.view.fighters || []).filter(p => p.team === team);
    if (!teamFighters.length) return;
    const totalHp = teamFighters.reduce((s, p) => s + Math.max(0, p.hp), 0);
    const totalMax = Math.max(1, teamFighters.reduce((s, p) => s + p.max, 0));
    const alive = teamFighters.filter(p => p.hp > 0).length;
    c.save();
    c.fillStyle = '#191b24eb';
    c.strokeStyle = team === 0 ? '#e35c4c' : '#e3b838';
    c.lineWidth = 2;
    c.fillRect(27, topY, W - 54, 62);
    c.strokeRect(27, topY, W - 54, 62);
    c.fillStyle = team === 0 ? '#ad352b' : '#a77e16';
    c.fillRect(36, topY - 16, 220, 16);
    c.fillStyle = '#ffffff';
    c.font = 'bold 10px monospace';
    c.textAlign = 'left';
    c.fillText(`${this.view.teamName(team)} (${alive}/${teamFighters.length})`, 42, topY - 4);
    c.fillStyle = '#111d22';
    c.fillRect(42, topY + 18, W - 84, 10);
    c.fillStyle = '#62cf76';
    c.fillRect(42, topY + 18, (W - 84) * Math.max(0, totalHp / totalMax), 10);
    c.fillStyle = '#dddce4';
    c.font = '10px monospace';
    c.fillText(teamFighters.slice(0, 4).map(p => title(p.name)).join(' · '), 42, topY + 46, W - 84);
    c.restore();
  }

  startRecording(audioEngine) {
    if (this.recording) return true;
    if(this.exporting)return false;
    this.exportFailed=false;
    if(!this.canvas?.captureStream||typeof MediaRecorder==='undefined'){this.onStatus('Video recording is unavailable in this browser.');return false;}
    const profile=RECORDING_PROFILES[this.quality]||RECORDING_PROFILES.fullhd;this.captureProfile={...profile};
    if(this.canvas){this.canvas.width=profile.width;this.canvas.height=profile.height;this.ctx=this.canvas.getContext('2d');}
    this.recording = true;
    this.chunks = [];
    this.framesRecorded = 0;
    this.highlights = [];
    this.recordStartTime=this.nowMilliseconds();this.recordPausedMs=0;this.recordPauseTime=null;this.recordStartedAt = Date.now();this.timelineStart=this.view.noticeTime||0;
    this.renderCompositeFrame();
    try {
      if (this.canvas?.captureStream && typeof MediaRecorder !== 'undefined') {
        const stream = this.canvas.captureStream(profile.fps);this.captureStream=stream;
        const mixedAudio=audioEngine?.getRecordingStream?.();
        if(mixedAudio){for(const track of mixedAudio.getAudioTracks())stream.addTrack(track.clone?.()||track);}
        else if(audioEngine?.enabled){throw new Error('Complete battle audio is unavailable');}
        else if (audioEngine?.music?.captureStream) {
          try {
            const audioTracks = audioEngine.music.captureStream().getAudioTracks();
            audioTracks.forEach(t => stream.addTrack(t));
          } catch {}
        }
        const mimes=['video/webm;codecs=h264,opus','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'];
        const mime=mimes.find(m=>MediaRecorder.isTypeSupported?.(m));
        this.recorder = new MediaRecorder(stream, {
          ...(mime?{mimeType:mime}:{}),
          videoBitsPerSecond:profile.videoBitsPerSecond,
          audioBitsPerSecond:192000
        });
        this.captureMime=this.recorder.mimeType||mime||'video/webm';
        this._persistReset({mimeType:this.captureMime,quality:this.quality,highlights:[],winnerSubtitle:this.winnerSubtitle,savedAt:Date.now()});
        this.recorder.ondataavailable = e => {
          if (e.data && e.data.size > 0) {this.chunks.push(e.data);this._persistChunk(e.data);}
        };
        this.recorder.onstop = () => this.finishExport();
        this.captureReady=new Promise(resolve=>{let settled=false;const ready=()=>{if(settled)return;settled=true;clearTimeout(timer);resolve(this.recording&&this.recorder?.state!=='inactive');};const timer=setTimeout(ready,1200);timer.unref?.();this.recorder.onstart=ready;this.recorder.onerror=()=>{if(!settled){settled=true;clearTimeout(timer);resolve(false);}};});
        this.recorder.start(1000);
        this.onStatus(`Recording ${profile.width}×${profile.height} · ${profile.fps} fps + audio…`);
        return true;
      }
    } catch {}
    this.recording=false;for(const track of this.captureStream?.getTracks?.()||[])track.stop?.();this.captureStream=null;this.onStatus('Recording could not start with the complete audio mix. Check Sound, or try the smaller video quality option.');
    return false;
  }

  tick() {
    if (this.recording) this.renderCompositeFrame();tickStudioExtras(this);
  }

  pauseRecording(on){if(!this.recording)return;const now=this.nowMilliseconds();if(on&&this.recordPauseTime==null)this.recordPauseTime=now;if(!on&&this.recordPauseTime!=null){this.recordPausedMs+=now-this.recordPauseTime;this.recordPauseTime=null;}try{if(on&&this.recorder?.state==='recording')this.recorder.pause?.();if(!on&&this.recorder?.state==='paused')this.recorder.resume?.();}catch{}}

  stopRecording() {
    if (!this.recording) return null;
    this.recording = false;this.exporting=true;this.onStatus('Preparing MP4…');
    if (this.recorder && this.recorder.state !== 'inactive') {
      try {
        this.recorder.stop();
        return this.lastExportUrl;
      } catch {}
    }
    return this.finishExport();
  }

  markHighlight(label, kind = 'moment') {
    const sec=this.timelineSeconds();
    const mm = Math.floor(sec / 60), ss = String(Math.floor(sec % 60)).padStart(2, '0');
    this.highlights.push({time: sec, stamp: `${mm}:${ss}`, frame: this.framesRecorded, label, kind});
    if(this.recording)this._persistMeta();
  }

  highlightSummary() {
    if (!this.highlights.length) return '';
    return this.highlights.slice(0, 6).map(h => `${h.stamp} ${h.label}`).join(' · ');
  }

  async finishExport() {
    if(this.exportPromise)return this.exportPromise;
    for(const track of this.captureStream?.getTracks?.()||[])track.stop?.();this.captureStream=null;
    if(!this.chunks.length){this.exporting=false;this.onStatus('No video was captured. Start recording and let the battle play before exporting.');return null;}
    this.exporting=true;this.exportFailed=false;this.onStatus('Preparing MP4 locally… Keep Studio open.');
    this._persistMeta();
    this.exportPromise=(async()=>{
      try{
        const source=new Blob(this.chunks,{type:this.captureMime||'video/webm'});
        const fps=RECORDING_PROFILES[this.quality]?.fps||60;
        const response=await fetch('/api/export-mp4',{method:'POST',headers:{'Content-Type':source.type,'X-PokeFight-Fps':String(fps)},body:source});
        if(!response.ok)throw new Error((await response.text()).slice(0,250)||'Local MP4 conversion failed.');
        if(!response.headers.get('Content-Type')?.includes('video/mp4'))throw new Error('The local server did not return an MP4. Restart the local server and retry.');
        const blob=await response.blob();
        if(!blob.size)throw new Error('The converted video was empty.');
        const url=URL.createObjectURL(blob);
        const a=document.createElement('a');a.href=url;
        a.download=`pokefightclub-9x16-${Date.now()}.mp4`;
        document.body.appendChild(a);a.click();a.remove();
        if(this.lastExportUrl)URL.revokeObjectURL(this.lastExportUrl);
        this.lastExportUrl=url;this.chunks=[];
        await this.clearPersistedCapture();
        this.exporting=false;
        const summary=this.highlightSummary();
        this.onStatus(`Exported 9:16 MP4 · H.264 + AAC${summary?' · Clips: '+summary:''}`);
        return url;
      }catch(error){
        this.exporting=false;this.exportFailed=true;
        this.onStatus(`MP4 export failed: ${error.message} Use Retry MP4; your capture is kept until you start another recording.`);
        return null;
      }finally{this.exportPromise=null;}
    })();
    return this.exportPromise;
  }
}
