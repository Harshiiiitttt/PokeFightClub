export function pickBattleArena(keys,seed,previous){
 const pool=[...new Set(keys)].filter(k=>k!==previous);
 if(!pool.length)return previous||keys[0];
 let n=(seed>>>0)^0xa53151;n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);n=(n^(n>>>16))>>>0;
 return pool[n%pool.length];
}
