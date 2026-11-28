const random=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
// Per-spectator timing is independent of rendering frequency and battle RNG.
export function crowdPose(view,index,zone=0,pulse=0){
 const seed=(view.crowdSeed||1)*.001+index*17.13+zone*137.7;
 const type=Math.floor(random(seed)*24),base=zone===1?1:zone>=2?2:0;
 if(!view.cinematic)return{type,hop:0,sway:0,tilt:0,frame:base};
 const time=view.clock||0,period=2.4+random(seed+1)*4.5,cycle=Math.floor(time/period),phase=(time+random(seed+2)*period)%period;
 const duration=.55+random(seed+3)*.8,excited=view.trainerOutro||pulse>.4;
 const active=phase<duration&&random(seed+cycle*31+4)>(excited?.08:.35);
 const q=active?Math.sin(phase/duration*Math.PI):0,beat=Math.sin(time*(8+random(seed+5)*4)+seed);
 const hop=q*Math.abs(beat)*(1.2+random(seed+6)*2.2+Math.min(1,pulse)*1.4);
 return{type,hop,sway:q*Math.sin(time*4+seed)*.8,tilt:q*Math.sin(time*5+seed)*.06,frame:base+(active&&beat>.2?3:0)};
}
