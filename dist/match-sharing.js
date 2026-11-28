import {TRAINERS,trainerTeams} from './trainer-rosters.js?v=116';
const MODES=new Set(['pokemon-duel','classic','trainer-duel','region-wars','starter-showdown','type-wars','legendary-clash','trainer-teams','army-battle','eternatus-raid','tournament']);
const ARENAS=new Set(['battlegrounds','kalos-river','silver','crossing','hollow','cinder','shipwreck','rainforest','bamboo','temple','rooftop','sakura','harbor','moonlit','autumn','champion','forest','coast','storm','frost','volcano','stadium','spear','temporal','eclipse','crystal']);
const validTrainer=id=>TRAINERS.some(t=>t.id===id);
export function encodeMatchURL(base,config){
 const url=new URL(base);url.search='';url.hash='';const q=url.searchParams;
 q.set('v','116');q.set('mode',config.mode==='trainer-duel'?(config.tag?'trainer-tag':'trainer'):config.mode);q.set('p1',config.trainers?.[0]||'red');q.set('p2',config.trainers?.[1]||'blue');
 for(const [i,team] of config.teams.entries())q.set(i?'tb':'ta',team.join(','));q.set('arena',config.arena);q.set('seed',String(config.seed>>>0));
 for(const key of ['depth','replay','mega','evolve','forms','cinematic'])q.set(key,config[key]?'1':'0');q.set('referenceDuel',config.referenceDuel===false?'0':'1');q.set('referenceIntro',config.referenceIntro===false?'0':'1');q.set('smoke',config.smoke===false?'0':'1');q.set('tease',config.tease===false?'0':'1');q.set('challenger',config.challenger||'auto');q.set('showcase',config.showcase||'off');q.set('rules',config.rules||'natural');q.set('style',config.style||'pmd');q.set('format',config.format||'simultaneous');if(config.names)config.names.forEach((n,i)=>q.set('name'+i,String(n).slice(0,60)));return url.href;
}
export function decodeMatchURL(input){
 const url=new URL(input,'http://localhost'),q=url.searchParams;if(!q.has('mode'))return null;if(url.search.length>14000)throw Error('Match link is too long.');
 const raw=q.get('mode'),mode=['trainer','trainer-tag'].includes(raw)?'trainer-duel':raw;if(!MODES.has(mode))throw Error('Unknown battle mode.');
 const trainers=[q.get('p1')||'red',q.get('p2')||'blue'];if(trainers.some(id=>!validTrainer(id)))throw Error('Unknown trainer.');
 const defaults=mode==='pokemon-duel'?[[6],[9]]:mode==='trainer-duel'?trainerTeams(trainers).teams:[[144,145,146],[243,244,245]];
 const teams=['ta','tb'].map((key,i)=>{const t=q.has(key)?q.get(key).split(',').map(Number):defaults[i];if(!t.length||t.length>60||t.some(id=>!Number.isInteger(id)||id<1||id>1025))throw Error('Invalid Pokémon team.');if(mode==='pokemon-duel'&&t.length!==1)throw Error('Pokémon duels need one Pokémon per side.');if(mode==='trainer-duel'&&t.length!==6)throw Error('Trainer teams need six Pokémon.');return t;});
 const arena=q.get('arena')||'champion';if(!ARENAS.has(arena))throw Error('Unknown arena.');const seed=Number(q.get('seed')??42);if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Invalid battle seed.');
 const result={mode,trainers,teams,arena,seed,tag:raw==='trainer-tag',showcase:q.get('showcase')||'off',rules:q.get('rules')||'natural',style:q.get('style')||'pmd',format:q.get('format')||'simultaneous',names:q.has('name0')?[String(q.get('name0')).slice(0,60),String(q.get('name1')||'').slice(0,60)]:null};
 result.referenceDuel=q.get('referenceDuel')!=='0';result.referenceIntro=q.get('referenceIntro')!=='0';result.smoke=q.get('smoke')!=='0';result.tease=q.get('tease')!=='0';result.challenger=q.get('challenger')||'auto';if(!['auto','25','94','150','384','445','890'].includes(result.challenger))throw Error('Invalid mystery challenger.');
 if(!['simultaneous','reinforcements'].includes(result.format))throw Error('Invalid format.');
 if(!['off','auto','z','tera'].includes(result.showcase)||!['natural','balanced'].includes(result.rules)||!['pmd','gba'].includes(result.style))throw Error('Invalid battle setting.');
 for(const key of ['depth','replay','mega','evolve','forms','cinematic'])result[key]=q.has(key)?q.get(key)==='1':['mega','evolve','cinematic'].includes(key);return result;
}
const stamp=(sec,separator='.')=>{const ms=Math.max(0,Math.round(sec*1000)),h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60;return [h,m,s].map(n=>String(n).padStart(2,'0')).join(':')+separator+String(ms%1000).padStart(3,'0');};
export function chapterEvents(highlights){
 const result=[{time:0,label:'Match start'}];for(const h of [...highlights].filter(h=>Number.isFinite(h.time)&&h.time>=0).sort((a,b)=>a.time-b.time)){
  const last=result.at(-1),text=String(h.label).replace(/[\r\n]+/g,' ').slice(0,200);if(h.time-last.time<.15){if(!last.label.includes(text))last.label+=' / '+text;}else result.push({time:h.time,label:text});
 }return result;
}
export const chaptersText=highlights=>chapterEvents(highlights).map(h=>`${Math.floor(h.time/60)}:${String(Math.floor(h.time%60)).padStart(2,'0')} ${h.label}`).join('\n');
export function captionsSRT(highlights){const events=chapterEvents(highlights);return events.map((h,i)=>`${i+1}\n${stamp(h.time,',')} --> ${stamp(Math.min(h.time+2.8,events[i+1]?.time??h.time+2.8),',')}\n${h.label}\n`).join('\n');}
