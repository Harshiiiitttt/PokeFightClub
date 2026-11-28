import {isStadiumArena} from './stadium-venues.js?v=116';
import {EXTENDED_WORLD} from './world-geometry.js?v=116';
import {isNaturalArena} from './arena-identities.js?v=116';
export const TRAINER_STANCES=[
 {x:232,y:146,w:76,h:68,feet:{x:270,y:210},hand:{x:270,y:180}},
 {x:232,y:794,w:76,h:68,feet:{x:270,y:858},hand:{x:270,y:828}}
];
export const ARENA_RAILS={left:10,right:530,top:184,bottom:868,gateLeft:220,gateRight:320};
export const DUEL_FIELD={left:48,right:492,top:274,bottom:780};
export const FLOOD_FIELD={left:48,right:492,top:216,bottom:836};
const OPEN_TRAINERS=[
 {x:232,y:146,w:76,h:68,feet:{x:270,y:210},hand:{x:270,y:180}},
 {x:232,y:830,w:76,h:68,feet:{x:270,y:894},hand:{x:270,y:864}}
];
const VENUE={trainers:TRAINER_STANCES,field:DUEL_FIELD,flood:FLOOD_FIELD,surface:{left:18,right:522,top:188,bottom:864},ground:{left:22,right:518,top:274,bottom:812},camera:{left:0,right:540,top:0,bottom:960}};
// Mirror the floor rectangles at the court edges. Their footprint extends
// 24px above the feet and 8px below; trainers stay attached to these positions.
const STADIUM_EDGE_GAP=18,STADIUM_BOX_ABOVE_FEET=24,STADIUM_BOX_BELOW_FEET=8;
const stadiumStance=feetY=>({x:248,y:feetY-64,w:44,h:68,feet:{x:270,y:feetY},hand:{x:270,y:feetY-30}});
export const STADIUM_TRAINERS=[stadiumStance(190+STADIUM_EDGE_GAP+STADIUM_BOX_ABOVE_FEET),stadiumStance(866-STADIUM_EDGE_GAP-STADIUM_BOX_BELOW_FEET)];
const STADIUM={...VENUE,trainers:STADIUM_TRAINERS};
const OPEN={trainers:OPEN_TRAINERS,field:{left:38,right:502,top:246,bottom:826},flood:{left:38,right:502,top:232,bottom:866},surface:{left:10,right:530,top:160,bottom:928},ground:{left:16,right:524,top:246,bottom:882},camera:{left:0,right:540,top:136,bottom:936}};
export function arenaLayout(source){const arena=source?.arena||source?.arenaKey,trainer=source?.trainerMode??source?.trainerDuel;return trainer&&isStadiumArena(arena)?STADIUM:trainer&&arena&&isNaturalArena(arena)?OPEN:VENUE;}
export const trainerStancesFor=source=>arenaLayout(source).trainers;
export const duelFieldFor=source=>arenaLayout(source).field;
export const floodFieldFor=source=>arenaLayout(source).flood;
export const surfaceBoundsFor=source=>arenaLayout(source).surface;
export const groundBoundsFor=source=>arenaLayout(source).ground;
export const cameraBoundsFor=source=>(source?.trainerMode||source?.trainerDuel)?EXTENDED_WORLD:arenaLayout(source).camera;
