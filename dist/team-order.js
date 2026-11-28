export function shuffledOrder(team,rng=Math.random){
 const order=[...team];for(let i=order.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 if(order.length>1&&order.every((id,i)=>id===team[i]))order.push(order.shift());return order;
}
export function movedOrder(team,from,to){
 const order=[...team];if(from<0||from>=order.length||to<0||to>=order.length)return order;
 const [id]=order.splice(from,1);order.splice(to,0,id);return order;
}
