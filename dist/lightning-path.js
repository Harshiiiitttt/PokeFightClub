// The flash and its ground scar share the same bends and branch junctions.
export function electricBoltPaths(from,to,tick=9,progress=1){
 const dx=to.x-from.x,dy=to.y-from.y,d=Math.max(1,Math.hypot(dx,dy)),nx=dx/d,ny=dy/d,points=[{...from}];
 for(let i=1;i<=18;i++){const q=i/18*progress,j=i===18?0:Math.sin(i*3.71+tick*1.7)*(8+Math.sin(q*Math.PI)*11);points.push({x:from.x+dx*q-ny*j,y:from.y+dy*q+nx*j});}
 const paths=[points];for(let i=2;i<17;i+=3){const p=points[i],side=i%2?1:-1;paths.push([p,{x:p.x-ny*side*24+nx*8,y:p.y+nx*side*24+ny*8},{x:p.x-ny*side*44-nx*5,y:p.y+nx*side*44-ny*5}]);}
 return paths;
}
