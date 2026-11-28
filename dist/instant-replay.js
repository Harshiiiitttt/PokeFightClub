export function drawInstantReplay(c,view){
 const s=view.instantReplay;if(!s)return false;const age=(view.noticeTime??view.presentationTime)-s.start,q=Math.max(0,Math.min(1,age/s.duration)),frame=s.frames[Math.min(s.frames.length-1,Math.floor(q*s.frames.length))];
 c.clearRect(0,0,540,960);c.imageSmoothingEnabled=false;if(frame)c.drawImage(frame.canvas,0,0,540,960);
 c.save();c.fillStyle='#081420ef';c.fillRect(150,170,240,29);c.strokeStyle='#e6cf8e';c.lineWidth=1;c.strokeRect(150,170,240,29);c.textAlign='center';c.fillStyle='#fff0c3';c.font='800 12px "Space Grotesk",Inter,sans-serif';c.fillText('INSTANT REPLAY · SLOW MOTION',270,189);c.fillStyle='#edc758';c.fillRect(150,201,240*q,2);c.restore();return true;
}
