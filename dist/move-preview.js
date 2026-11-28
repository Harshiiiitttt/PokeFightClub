import {moves,title} from './engine.js?v=116';
export function initMovePreview({run,mode,busy},doc=document){
 const select=doc.querySelector('#preview-move'),button=doc.querySelector('#preview-attack');if(!select||!button)return()=>{};
 const types=[...new Set(moves.map(m=>m.type))].sort();for(const type of types){const group=doc.createElement('optgroup');group.label=title(type);for(const move of moves.filter(m=>m.type===type).sort((a,b)=>a.name.localeCompare(b.name))){const option=doc.createElement('option');option.value=move.name;option.textContent=title(move.name);group.append(option);}select.append(group);}
 select.querySelector('option[value="thunderbolt"]')?.setAttribute('selected','');
 const update=()=>{const disabled=busy()||!['trainer-duel','pokemon-duel'].includes(mode());for(const id of ['preview-move','preview-side','preview-outcome','preview-attack'])doc.getElementById(id).disabled=disabled;doc.getElementById('preview-hint').textContent=['trainer-duel','pokemon-duel'].includes(mode())?'Try any attack with the active Pokémon. Your matchup resets afterward.':'Choose Trainer Duel or Pokémon Duel to preview an attack.';};
 button.addEventListener('click',()=>run({name:select.value,team:Number(doc.getElementById('preview-side').value),dodge:doc.getElementById('preview-outcome').value==='dodge'}));update();return update;
}
