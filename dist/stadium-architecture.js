// Layout inspiration: Commons' Colosseum interior photographs and the Lumiose
// Conference stadium reference. All rendered artwork here is native canvas geometry.
export const STADIUM_LAYOUTS={
 battlegrounds:{bowl:'rect',court:'rect',feature:'led'},
 champion:{bowl:'chamfer',court:'chamfer',feature:'column'},
 'aurora-dome':{bowl:'round',court:'round',feature:'glass'},
 'ember-colosseum':{bowl:'oval',court:'chamfer',feature:'arch'},
 'storm-dome':{bowl:'octagon',court:'octagon',feature:'gantry'}
};
export function stadiumOutline(c,key,x,y,w,h,growth=0,court=false){
 const p=STADIUM_LAYOUTS[key]||STADIUM_LAYOUTS.battlegrounds,shape=court?p.court:p.bowl;c.beginPath();
 if(shape==='rect'){c.rect(x,y,w,h);return;}
 if(shape==='round'||shape==='oval'){const r=court?48:Math.min(w*.48,(shape==='oval'?110:60)+growth*.7);c.roundRect(x,y,w,h,r);return;}
 const cut=court?(shape==='octagon'?60:36):Math.min(w*.27,(shape==='octagon'?52:24)+growth*.34);
 for(const [i,p] of [[x+cut,y],[x+w-cut,y],[x+w,y+cut],[x+w,y+h-cut],[x+w-cut,y+h],[x+cut,y+h],[x,y+h-cut],[x,y+cut]].entries())i?c.lineTo(...p):c.moveTo(...p);c.closePath();
}
export function stadiumCourtPath(c,key,inset=0){stadiumOutline(c,key,43+inset,190+inset,454-inset*2,676-inset*2,0,true);}
export const CORNER_FEATURES=[{x:14,y:168},{x:526,y:168},{x:14,y:890},{x:526,y:890}];
export function nearStadiumFeature(x,y){return CORNER_FEATURES.some(p=>Math.abs(p.x-x)<23&&Math.abs(p.y-y)<34);}
export function drawVenueArchitecture(c,view,p){
 const layout=STADIUM_LAYOUTS[view.arena]||STADIUM_LAYOUTS.battlegrounds;c.save();
 if(layout.feature==='glass'){
  c.save();c.beginPath();c.rect(-160,-160,860,1280);c.rect(39,186,462,684);c.clip('evenodd');
  for(const r of [330,380,430]){c.strokeStyle='#98cbd152';c.lineWidth=5;c.beginPath();c.ellipse(270,528,r,r*1.4,0,0,Math.PI*2);c.stroke();c.strokeStyle='#d5faf74d';c.lineWidth=1;c.stroke();}c.restore();
 }
 for(const {x,y} of CORNER_FEATURES){
  c.fillStyle='#060d1b66';c.fillRect(x-9,y+9,28,7);
  if(layout.feature==='arch'){
   c.fillStyle='#ac8762';c.fillRect(x-18,y-15,36,25);c.beginPath();c.arc(x,y-15,18,Math.PI,0);c.fill();c.fillStyle='#251d25';c.fillRect(x-10,y-14,20,24);c.beginPath();c.arc(x,y-14,10,Math.PI,0);c.fill();c.fillStyle='#dfbd89';for(const sign of [-1,1]){c.fillRect(x+sign*15-2,y-16,4,28);c.fillRect(x+sign*15-5,y+9,10,3);}c.fillRect(x-3,y-34,6,7);
  }else if(layout.feature==='column'){
   c.fillStyle='#a7afbd';c.fillRect(x-6,y-26,12,33);c.fillStyle='#566178';c.fillRect(x-3,y-24,2,29);c.fillStyle='#e4c884';c.fillRect(x-10,y-28,20,5);c.fillRect(x-10,y+5,20,5);c.fillStyle='#6f3f75';c.fillRect(x+9,y-22,9,22);c.fillStyle='#d0aa6e';c.fillRect(x+11,y-20,5,2);
  }else if(layout.feature==='gantry'){
   c.fillStyle='#748b98';for(const sign of [-1,1])c.fillRect(x+sign*12-3,y-24,6,34);c.strokeStyle='#c0dce5';c.lineWidth=3;c.beginPath();c.moveTo(x-13,y-24);c.lineTo(x+13,y+6);c.moveTo(x+13,y-24);c.lineTo(x-13,y+6);c.stroke();c.fillStyle='#c4a76b';c.fillRect(x-17,y+7,34,4);
  }else{
   c.fillStyle=layout.feature==='glass'?'#415e7c':'#21314f';c.fillRect(x-7,y-31,14,40);c.fillStyle=p.accent;c.fillRect(x-3,y-27,6,29);c.fillStyle='#e9f7fa';c.fillRect(x-4,y-31,8,3);c.fillStyle='#7089a3';c.fillRect(x-11,y+7,22,4);
  }
 }
 c.restore();
}
