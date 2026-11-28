import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {exportMp4} from '../mp4-export.mjs';
import {RecordingStudio} from '../dist/recording-studio.js';

const directory=await fs.mkdtemp(path.join(os.tmpdir(),'pokefight-mp4-test-'));
const server=http.createServer((req,res)=>void exportMp4(req,res));
const run=(command,args)=>{const result=spawnSync(command,args,{encoding:'utf8',windowsHide:true});assert.equal(result.status,0,result.stderr||result.error?.message);return result.stdout;};
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url=process.env.MP4_TEST_URL||`http://127.0.0.1:${server.address().port}/api/export-mp4`;
const originalFetch=globalThis.fetch;
try{
  let source,converted;
  for(const [width,height,fps] of [[540,960,30],[1080,1920,60]]){
    const input=path.join(directory,`${width}.webm`),output=path.join(directory,`${width}.mp4`);
    run('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','lavfi','-i',`testsrc2=size=${width}x${height}:rate=${fps}`,'-f','lavfi','-i','sine=frequency=440:sample_rate=48000','-t','0.3','-c:v','libvpx','-deadline','realtime','-cpu-used','8','-c:a','libopus',input]);
    source=await fs.readFile(input);
    const response=await fetch(url,{method:'POST',body:source});
    assert.equal(response.status,200,await (response.status===200?Promise.resolve(''):response.text()));
    assert.equal(response.headers.get('content-type'),'video/mp4');
    converted=Buffer.from(await response.arrayBuffer());await fs.writeFile(output,converted);
    const probe=JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',output]));
    assert(probe.format.format_name.includes('mp4'));
    const video=probe.streams.find(s=>s.codec_type==='video'),audio=probe.streams.find(s=>s.codec_type==='audio');
    assert.equal(video.codec_name,'h264');assert.equal(video.pix_fmt,'yuv420p');
    assert.equal(video.width,width);assert.equal(video.height,height);assert.equal(video.r_frame_rate,`${fps}/1`);
    assert.equal(audio.codec_name,'aac');
    assert(converted.indexOf('moov')<converted.indexOf('mdat'),'Fast-start metadata precedes video payload');
    console.log(`Real MP4 verified: ${width}×${height} · ${fps} fps · H.264 / AAC`);
  }
  assert.equal((await fetch(url,{method:'POST',body:'invalid recording'})).status,422);
  assert.equal((await fetch(url,{method:'POST',headers:{Origin:'https://example.com'},body:source})).status,403);
  assert.equal((await fetch(url)).status,405);
  {
    let status=0,body='';
    const fakeReq={method:'POST',headers:{host:'127.0.0.1:4173','content-length':String(3*1024*1024*1024)},once(){},off(){},setTimeout(){}};
    const fakeRes={headersSent:false,destroyed:false,writeHead(s){status=s;return this;},end(m){body=String(m||'');},once(){},off(){},setTimeout(){}};
    await exportMp4(fakeReq,fakeRes);assert.equal(status,413);assert(body.includes('2 GB'));
  }
  // Exercise Studio's actual upload, MP4 blob download, failure and retry path.
  const statuses=[],downloads=[];
  const studio=new RecordingStudio({},null,msg=>statuses.push(msg));
  globalThis.document={body:{appendChild(){}},createElement:()=>({click(){downloads.push({name:this.download,url:this.href});},remove(){}})};
  let release;
  globalThis.fetch=async(request,options)=>{assert.equal(request,'/api/export-mp4');assert.equal(options.method,'POST');assert.equal(options.body.type,'video/webm');await new Promise(resolve=>release=resolve);return new Response(converted,{headers:{'Content-Type':'video/mp4'}});};
  studio.chunks=[new Blob([source])];
  const pending=studio.finishExport();
  assert(studio.exporting);assert.equal(studio.startRecording(),false);assert.equal(studio.setQuality('compact'),false);
  release();assert(await pending);assert.equal(downloads.length,1);assert(downloads[0].name.endsWith('.mp4'));
  const downloaded=await originalFetch(downloads[0].url);assert.equal(downloaded.headers.get('content-type'),'video/mp4');assert(Buffer.from(await downloaded.arrayBuffer()).equals(converted));
  assert.equal(studio.chunks.length,0);assert.equal(studio.exporting,false);
  studio.chunks=[new Blob([source])];globalThis.fetch=async()=>new Response('Conversion failed',{status:422});
  assert.equal(await studio.finishExport(),null);assert(studio.exportFailed);assert.equal(studio.chunks.length,1);assert.equal(downloads.length,1);
  globalThis.fetch=async()=>new Response(converted,{headers:{'Content-Type':'video/mp4'}});
  assert(await studio.finishExport());assert.equal(studio.exportFailed,false);assert.equal(downloads.length,2);
  URL.revokeObjectURL(studio.lastExportUrl);
  // Verify capture chunks & highlights persist in IndexedDB across reload until export succeeds.
  {
    const stores={chunks:[],meta:new Map()};
    const makeTx=(names,mode)=>({
      objectStore:n=>n==='chunks'?{
        clear(){stores.chunks.length=0;},
        add(v){stores.chunks.push(v);},
        getAll(){return{result:[...stores.chunks]};}
      }:{
        put(v,k){stores.meta.set(k,v);},
        delete(k){stores.meta.delete(k);},
        get(k){return{result:stores.meta.get(k)};}
      },
      set oncomplete(fn){queueMicrotask(fn);},
      set onerror(_){},
      set onabort(_){}
    });
    const db={objectStoreNames:{contains:()=>true},transaction:makeTx,close(){}};
    globalThis.indexedDB={open:()=>{const r={result:db};queueMicrotask(()=>r.onsuccess?.());return r;}};
    const rec1=new RecordingStudio({},null);
    rec1.captureMime='video/webm;codecs=vp9,opus';rec1.quality='compact';
    await rec1._persistReset({mimeType:rec1.captureMime,quality:'compact',highlights:[],winnerSubtitle:'WIN',savedAt:1});
    await rec1._persistChunk(new Blob([source]));
    rec1.highlights=[{time:2,stamp:'00:02',frame:60,label:'KO',kind:'ko'}];
    await rec1._persistMeta();
    // Simulate fresh RecordingStudio after page reload
    const rec2Statuses=[];
    const rec2=new RecordingStudio({},null,m=>rec2Statuses.push(m));
    assert.equal(await rec2.restorePersistedCapture(),true);
    assert.equal(rec2.chunks.length,1);assert.equal(rec2.quality,'compact');assert.equal(rec2.highlights.length,1);assert(rec2.exportFailed);assert(rec2Statuses.at(-1).includes('Restored saved recording'));
    globalThis.fetch=async()=>new Response(converted,{headers:{'Content-Type':'video/mp4'}});
    assert(await rec2.finishExport());
    assert.equal(stores.chunks.length,0,'Persisted capture must clear after successful MP4 export');
    URL.revokeObjectURL(rec2.lastExportUrl);
    delete globalThis.indexedDB;
  }
  console.log('Studio MP4 download, busy guard, retained capture, IndexedDB reload persistence and retry passed.');
}finally{
  globalThis.fetch=originalFetch;delete globalThis.document;
  await new Promise(resolve=>server.close(resolve));
  await fs.rm(directory,{recursive:true,force:true});
}
