import {isRiverWater} from './river-battlefield.js?v=116';
import {arenaCatalog} from './arena-catalog.js?v=116';
import {FLOOR_STYLES} from './game-environment-data.js?v=116';
export function arenaSurface(arena,x,y){
 if(['battlegrounds','champion','aurora-dome','storm-dome'].includes(arena))return 'stone';
 if(arena==='ember-colosseum')return 'soil';
 if(arena==='kalos-river')return x!=null&&isRiverWater(arena,x,y)?'water':'grass';
 if(['storm','rainforest','shipwreck','coast','harbor'].includes(arena))return 'wet';
 if(['silver','frost'].includes(arena)||arenaCatalog[arena]?.mood==='snow')return 'snow';
 const kind=FLOOR_STYLES[arena]?.[1],material=arenaCatalog[arena]?.material;
 if(kind==='grass')return 'grass';if(kind==='stone'||['stone','asphalt'].includes(material))return 'stone';if(kind==='ice'||material==='ice')return 'snow';return 'soil';
}
