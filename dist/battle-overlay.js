import {drawConferenceCallouts} from './conference-moves.js?v=116';
import {drawTrainerRecallCaption} from './trainer-recall.js?v=116';
import {drawTrainerMoveLane} from './move-labels.js?v=116';
import {drawMangaImpact,drawReferenceReadouts} from './reference-duel.js?v=116';
import {drawReferenceIntro} from './reference-intro.js?v=116';
import {drawEditedOutro} from './edited-outro.js?v=116';
import {drawBracketOutro} from './battlegrounds-drama.js?v=116';
import {drawInstantReplay} from './instant-replay.js?v=116';
import {drawTagHUD} from './anime-fx.js?v=116';
import {drawFaintNotices} from './faint-notices.js?v=116';
import {drawClutchVignette,drawBroadcastExtras,drawTrainerCutIn} from './duel-showcase.js?v=116';
import {drawTrainerHUD,drawTrainerOutro} from './trainer-duel.js?v=116';
// Shared by the live HUD and the recording's native-resolution overlay.
export function drawBattleOverlay(c,view){
 if(drawBracketOutro(c,view))return;
 if(drawEditedOutro(c,view))return;
 if(drawInstantReplay(c,view))return;drawFaintNotices(c,view);if(view.trainerMode&&view._letterboxNow>.01){c.save();c.fillStyle='#05070d';const h=Math.round(92*view._letterboxNow);c.fillRect(0,0,540,h);c.fillRect(0,960-h,540,h);c.restore();}drawConferenceCallouts(c,view);drawMangaImpact(c,view);drawClutchVignette(c,view);drawTrainerHUD(c,view);drawTagHUD(c,view);drawTrainerMoveLane(c,view);
 drawBroadcastExtras(c,view);drawTrainerCutIn(c,view);drawTrainerOutro(c,view);drawTrainerRecallCaption(c,view);drawReferenceReadouts(c,view);drawReferenceIntro(c,view);
}
