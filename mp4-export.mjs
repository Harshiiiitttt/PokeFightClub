import fs from 'node:fs';
import {mkdtemp, mkdir, rm, stat} from 'node:fs/promises';
import path from 'node:path';
import {Transform} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {spawn} from 'node:child_process';

const MAX_BYTES=2*1024*1024*1024;
let busy=null;
const ENCODERS=[
 {name:'h264_nvenc',args:['-c:v','h264_nvenc','-preset','p5','-tune','hq','-rc','vbr','-cq','18','-b:v','0']},
 {name:'h264_qsv',args:['-c:v','h264_qsv','-preset','medium','-global_quality','18']},
 {name:'libx264',args:['-c:v','libx264','-preset','veryfast','-crf','18','-threads','4']}
];
let encoderPromise;
function probeEncoder(encoder){return new Promise(resolve=>{const child=spawn('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-f','lavfi','-i','color=size=128x128:rate=30','-frames:v','3',...encoder.args,'-pix_fmt','yuv420p','-f','null','-'],{windowsHide:true,stdio:'ignore'});let settled=false;const finish=ok=>{if(settled)return;settled=true;clearTimeout(timer);resolve(ok);};const timer=setTimeout(()=>{child.kill();finish(false);},8000);child.once('error',()=>finish(false));child.once('close',code=>finish(code===0));});}
function probeInputVideo(input){return new Promise(resolve=>{const child=spawn('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,r_frame_rate','-of','csv=p=0',input],{windowsHide:true});let out='';child.stdout.on('data',d=>out+=d);child.stderr.resume();const timer=setTimeout(()=>{child.kill();resolve(null);},5000);child.once('error',()=>{clearTimeout(timer);resolve(null);});child.once('close',()=>{clearTimeout(timer);const [wStr,rateStr]=out.trim().split(',');const width=Number(wStr)||0;const [num,den]=String(rateStr||'').split('/').map(Number);const fps=den?num/den:(num||0);resolve({width,fps});});});}
export function getMp4Encoder(){return encoderPromise??=(async()=>{for(const encoder of ENCODERS.slice(0,-1))if(await probeEncoder(encoder))return encoder;return ENCODERS.at(-1);})();}


// The browser's recording stays on this computer throughout conversion.
export async function exportMp4(req,res){
  req.setTimeout?.(0);res.setTimeout?.(0);
  const fail=(status,message)=>{if(!res.headersSent&&!res.destroyed)res.writeHead(status,{'Content-Type':'text/plain','Cache-Control':'no-store'}).end(message);};
  if(req.method!=='POST'){res.setHeader('Allow','POST');fail(405,'Use POST to export a recording.');return;}
  const host=req.headers.host;
  if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host||'') || (req.headers.origin&&req.headers.origin!==`http://${host}`)){
    fail(403,'Export must start from the local Studio.');return;
  }
  if(busy){fail(409,'Another MP4 is being prepared. Try again when it finishes.');return;}
  if(Number(req.headers['content-length'])>MAX_BYTES){fail(413,'Recording exceeds the 2 GB export limit.');return;}
  const conversion=Symbol();busy=conversion;
  let directory,child,timeout;
  const abort=()=>child?.kill();
  res.once('close',abort);
  try{
    const temporaryRoot=path.join(import.meta.dirname,'.local-runtime','mp4-temp');await mkdir(temporaryRoot,{recursive:true});directory=await mkdtemp(path.join(temporaryRoot,'pokefight-mp4-'));
    const input=path.join(directory,'capture.webm'),output=path.join(directory,'battle.mp4');
    let size=0;
    const limiter=new Transform({transform(chunk,encoding,done){size+=chunk.length;done(size>MAX_BYTES?new Error('Recording exceeds the 2 GB export limit.'):null,chunk);}});
    await pipeline(req,limiter,fs.createWriteStream(input));
    if(!size)throw new Error('No video was received.');
    if(res.destroyed)throw new Error('Export cancelled.');
    const encoder=await getMp4Encoder(),conversionStarted=Date.now();
    const reqFps=Number(req.headers['x-pokefight-fps']);
    let fpsArgs=[];
    if(Number.isFinite(reqFps)&&reqFps>=15&&reqFps<=120){fpsArgs=['-r',String(Math.round(reqFps))];}
    else{const probed=await probeInputVideo(input);if(probed&&probed.fps>120)fpsArgs=['-r',probed.width>=900?'60':'30'];}
    const encode=codec=>new Promise((resolve,reject)=>{
      child=spawn('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y','-threads','2','-i',input,
        '-map','0:v:0','-map','0:a:0?',...codec.args,'-g','30','-bf','2','-fps_mode','cfr',...fpsArgs,
        '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-pix_fmt','yuv420p',
        '-c:a','aac','-b:a','192k','-movflags','+faststart',output],{windowsHide:true});
      timeout=setTimeout(()=>{child.kill();reject(new Error('MP4 preparation timed out. Your saved capture can be retried.'));},30*60*1000);
      child.stdout.resume();child.stderr.resume();
      child.once('error',error=>{clearTimeout(timeout);reject(new Error(error.code==='ENOENT'?'MP4 conversion needs FFmpeg installed on this computer.':'Could not start MP4 conversion.'));});
      child.once('close',code=>{clearTimeout(timeout);code===0?resolve():reject(new Error('Could not convert this recording to MP4. Your capture is still available to retry.'));});
    });
    let usedEncoder=encoder;
    try{await encode(encoder);}catch(error){if(encoder.name==='libx264'||res.destroyed||error.message.includes('timed out'))throw error;usedEncoder=ENCODERS.at(-1);await encode(usedEncoder);}
    res.setHeader('X-PokeFight-Encoder',usedEncoder.name);res.setHeader('X-PokeFight-Export-Seconds',((Date.now()-conversionStarted)/1000).toFixed(2));
    clearTimeout(timeout);
    const info=await stat(output);
    if(busy===conversion)busy=null;
    res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':info.size,'Cache-Control':'no-store','Content-Disposition':'attachment; filename="pokefightclub-9x16.mp4"'});
    await pipeline(fs.createReadStream(output),res);
  }catch(error){fail(422,error.message);}
  finally{
    clearTimeout(timeout);res.off('close',abort);
    if(busy===conversion)busy=null;
    if(directory)await rm(directory,{recursive:true,force:true});
  }
}
