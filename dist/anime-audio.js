export const AUDIO_MIXES={punchy:{music:.045,effects:1},balanced:{music:.25,effects:.85},sfx:{music:0,effects:.9}};
export function applyAudioMix(audio,name){const mix=AUDIO_MIXES[name]||AUDIO_MIXES.balanced;audio.setMix('music',mix.music);audio.setMix('effects',mix.effects);audio.musicEnabled=name!=='sfx';audio.background?.(audio.battling);return mix;}
export function updateAceAudio(audio,view){
 if(!view.trainerMode||view.pokemonOnly&&!view.fighters.some(p=>p.hp>0&&p.hp/p.max<=.32))return;const counts=[0,1].map(t=>view.fighters.filter(p=>p.team===t&&p.hp>0).length),ace=counts.every(n=>n>0&&n<=2);
 if(ace&&!view.aceMusicRaised){view.aceMusicRaised=true;audio.setEnergy?.(1);view.onHighlight?.('Champion Ace Theme','audio');}
 if(counts.every(n=>n===1)&&!view.finalCrowdPlayed){view.finalCrowdPlayed=true;audio.synth?.('crowd_swell',.8);view.onHighlight?.('Final Pokémon Face-off','clutch');}
}
