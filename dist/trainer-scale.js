// Height is in decimetres. Compress species differences for readable overhead battles; position never affects scale.
import {pokemonHeights,formHeights} from './pokemon-heights.js?v=116';
import {spriteExtent} from './sprite-layout.js?v=116';
function resolvedHeightDm(p){
 const formKey=p.formKey||(p.ashGreninja?'ash-658':p.mega?'mega-'+p.id:null);
 return (formKey&&formHeights[formKey])||p.height||pokemonHeights[p.id]||15;
}
export function trainerVisualExtent(p){const metres=resolvedHeightDm(p)/10;const span=metres<=.4?24+23*metres:33.2+33*Math.log2(1+(metres-.4)*.75);const base=Math.max(24,Math.min(p.mega||p.formKey?118:108,span));return p.id===6&&(p.mega||/mega/i.test(p.formKey||''))?Math.min(126,base*1.22):p.id===9?base*1.25:p.id===723?base*1.25:p.id===724?base*1.2:[500,503].includes(p.id)?base*1.28:base;}
export function trainerVisualScale(p){const base=trainerVisualExtent(p)/spriteExtent(p.id),height=resolvedHeightDm(p),reference=Number(p.el?.querySelector('canvas')?.dataset.referenceHeight);const scale=height>=15&&reference>0?Math.max(base,Math.min(base*1.65,(height>=20?78:70)/reference)):base;return scale*(p.id===9?1.25:1)*(p.id===260&&(p.mega||p.formKey==='mega-260')?.88:1);}
