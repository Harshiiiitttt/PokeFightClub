// Reuse quiet, representative patches of the actual finished floor. This keeps
// native pixel grain and lighting consistent rather than adjoining unrelated tiles.
export function terrainPatches(view){
 const groups=new Map();
 for(let y=240;y<=816;y+=64)for(const x of [72,112,152,380,420,452]){
  let data;try{data=view.bg.getImageData(x,y,24,24).data;}catch{return [];}
  if(!data||data.length!==24*24*4)return [];
  const mean=[0,0,0];let count=0;for(let i=0;i<data.length;i+=16){for(let k=0;k<3;k++)mean[k]+=data[i+k];count++;}for(let k=0;k<3;k++)mean[k]/=count;
  let variance=0;for(let i=0;i<data.length;i+=16)for(let k=0;k<3;k++)variance+=(data[i+k]-mean[k])**2;variance/=count*3;
  const key=mean.map(v=>Math.round(v/20)).join(','),patch={x,y,variance,mean};if(!groups.has(key))groups.set(key,[]);groups.get(key).push(patch);
 }
 const group=[...groups.values()].sort((a,b)=>b.length-a.length)[0]||[];
 return group.sort((a,b)=>a.variance-b.variance).slice(0,12);
}
export function paintContinuousTerrain(c,view,seed,random){
 const patches=terrainPatches(view);if(!patches.length)return false;
 const representative=patches[0].mean;
 function edgePatch(xs,y){
  const choices=[];for(const x of xs){const data=view.bg.getImageData(x,y,24,24).data,mean=[0,0,0];let n=0;
   for(let i=0;i<data.length;i+=16){for(let k=0;k<3;k++)mean[k]+=data[i+k];n++;}for(let k=0;k<3;k++)mean[k]/=n;
   let variance=0;for(let i=0;i<data.length;i+=16)for(let k=0;k<3;k++)variance+=(data[i+k]-mean[k])**2;
   const color=mean.reduce((s,v,k)=>s+(v-representative[k])**2,0);choices.push({x,y,score:variance/(n*3)+Math.max(0,color-1800)});
  }return choices.sort((a,b)=>a.score-b.score)[0];
 }
 for(let y=-168,row=0;y<1120;y+=24,row++){
  const sy=Math.max(192,Math.min(864,y)),left=view.arena==='kalos-river'?null:edgePatch([64,96,128],sy),right=view.arena==='kalos-river'?null:edgePatch([388,420,452],sy);
  for(let x=-168,col=0;x<700;x+=24,col++){const p=x<96&&left?left:x>444&&right?right:patches[Math.floor(random(seed,row*79+col)*patches.length)];c.drawImage(view.scenery,p.x,p.y,24,24,x,y,24,24);}
 }
 return true;
}
