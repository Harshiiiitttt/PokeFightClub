// A code-drawn pixel courtyard using the existing trainer/NPC layer and safe arena bounds.
export function drawAutumnCourtyard(c){
 c.save();c.fillStyle='#8b764e';c.fillRect(0,0,540,960);c.fillStyle='#bd944f';c.fillRect(16,186,508,680);
 for(let i=0;i<640;i++){const x=20+(i*97%496),y=192+(i*173%664);c.fillStyle=['#a78645','#c59e59','#d2ac66','#ae8b48'][i%4];c.fillRect(x,y,2+i%4,1+i%2);}
 c.strokeStyle='#766e61';c.lineWidth=37;c.beginPath();c.moveTo(12,410);c.lineTo(528,652);c.stroke();
 c.save();c.beginPath();c.moveTo(0,385);c.lineTo(540,642);c.lineTo(540,680);c.lineTo(0,423);c.closePath();c.clip();
 for(let row=0;row<24;row++)for(let col=0;col<30;col++){const x=col*21-(row%2)*10,y=380+row*13;c.fillStyle=['#787568','#8d8673','#777566','#a2967d'][(col*7+row*3)%4];c.fillRect(x+1,y+1,19,11);c.fillStyle='#b2a78b';c.fillRect(x+2,y+1,17,1);c.fillStyle='#605f56';c.fillRect(x+19,y+2,1,9);}c.restore();
 for(let i=0;i<44;i++){const x=24+i*97%488,y=210+i*137%615;c.globalAlpha=.16;c.fillStyle=i%2?'#75592e':'#edc77e';c.beginPath();c.ellipse(x,y,13+i%4*6,4+i%3,0,0,Math.PI*2);c.fill();}c.globalAlpha=1;
 const tree=(x,y,variant)=>{c.fillStyle='#65432d';c.fillRect(x-3,y-4,7,30);c.fillStyle='#8f6138';c.fillRect(x-1,y,2,24);c.fillStyle='#77533155';c.beginPath();c.ellipse(x+4,y+25,20,6,0,0,Math.PI*2);c.fill();
 const widths=[18,30,40,46,48,44,34,20];for(let row=0;row<widths.length;row++){const w=widths[row],yy=y-31+row*6;c.fillStyle='#81502d';c.fillRect(x-w/2-2,yy-1,w+4,8);c.fillStyle=['#bb7435','#d6913c','#e8ab48','#d7943c'][(row+variant)%4];c.fillRect(x-w/2,yy,w,6);for(let j=0;j<5;j++){const xx=x-w/2+3+(j*11+variant*7)%Math.max(4,w-6);c.fillStyle=j%2?'#edbb5c':'#b16c31';c.fillRect(xx,yy+1,3+j%2,2);}}};
 for(let i=0;i<14;i++){tree(10,200+i*47,i);tree(530,200+i*47,i+2);}for(let i=0;i<11;i++){tree(33+i*47,178,i);tree(33+i*47,876,i+1);}
 // A pavilion at the left boundary and lantern posts provide stable camera landmarks.
 c.fillStyle='#4e3d38';c.fillRect(0,532,27,85);c.fillStyle='#945b3d';c.fillRect(0,535,23,4);c.fillRect(0,603,23,4);c.fillStyle='#414450';c.beginPath();c.moveTo(-16,526);c.lineTo(14,506);c.lineTo(42,526);c.closePath();c.fill();c.fillStyle='#8c9092';c.fillRect(0,525,42,3);
 for(const [x,y] of [[50,270],[490,775]]){c.fillStyle='#71614a';c.fillRect(x-2,y,4,22);c.fillStyle='#e6bd6b';c.fillRect(x-5,y-9,10,10);c.fillStyle='#6a5141';c.fillRect(x-6,y-11,12,3);}
 c.restore();
}
