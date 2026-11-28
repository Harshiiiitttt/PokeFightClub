import {TRAINERS, YOUTUBER_BRACKET_IDS, trainerFor} from './trainer-rosters.js?v=116';
import {visibleBounds} from './sprite-layout.js?v=116';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ============================================================================
// TOURNAMENT BRACKET OUTRO SCREEN (Reel 2:52 - 2:54 exact layout & animation!)
// ============================================================================
function drawTrophy(c, x, y, scale = 1, centerCup = false) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.fillStyle = '#18141e';
  c.fillRect(-16, -18, 32, 22);
  c.fillRect(-6, 4, 12, 8);
  c.fillRect(-13, 11, 26, 7);
  // Handles
  c.strokeStyle = centerCup ? '#ffd452' : '#f5be41';
  c.lineWidth = 3.5;
  c.strokeRect(-21, -13, 42, 12);
  // Gold cup body
  c.fillStyle = centerCup ? '#ffe066' : '#f5be41';
  c.fillRect(-14, -16, 28, 18);
  c.fillStyle = '#fff5b8';
  c.fillRect(-11, -14, 7, 14);
  // Stem & base
  c.fillStyle = '#d99b26';
  c.fillRect(-4, 4, 8, 7);
  c.fillStyle = '#7c4d1e';
  c.fillRect(-11, 12, 22, 5);
  c.restore();
}

function drawPortraitSlot(c, view, x, y, w, h, entry, eliminated = false, highlight = false) {
  c.save();
  c.fillStyle = '#111626';
  c.fillRect(x - 2, y - 2, w + 4, h + 4);
  c.strokeStyle = highlight ? '#ffe066' : eliminated ? '#4b5268' : '#d8b454';
  c.lineWidth = highlight ? 2.5 : 1.5;
  c.strokeRect(x - 1, y - 1, w + 2, h + 2);

  if (!entry) {
    c.fillStyle = '#1b233b';
    c.fillRect(x, y, w, h);
    c.fillStyle = '#6c7a9c';
    c.font = '900 24px "Space Grotesk", Inter, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('?', x + w / 2, y + h / 2);
    c.restore();
    return;
  }

  c.fillStyle = eliminated ? '#2d3344' : '#6c5ce7';
  c.fillRect(x, y, w, h - 14);

  const img = entry.art && view.images?.['trainer-art-' + entry.art];
  if (img?.width) {
    const b = visibleBounds(img, {x: 0, y: 0, width: img.width, height: img.height});
    const sc = Math.min((w - 4) / b.width, (h - 16) / b.height);
    const dw = b.width * sc, dh = b.height * sc;
    c.save();
    if (eliminated) c.globalAlpha = 0.42;
    c.imageSmoothingEnabled = false;
    c.drawImage(img, b.x, b.y, b.width, b.height, x + (w - dw) / 2, y + h - 14 - dh, dw, dh);
    c.restore();
  }

  // Nameplate strip at bottom of portrait box
  c.fillStyle = eliminated ? '#1e2230' : '#12182b';
  c.fillRect(x, y + h - 14, w, 14);
  c.fillStyle = eliminated ? '#8890a4' : '#fff8e6';
  c.font = '800 8px "Space Grotesk", Inter, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(String(entry.name || '').toUpperCase(), x + w / 2, y + h - 6.5, w - 4);
  c.restore();
}

export function buildBracketOutroModel(view, winner, tournament = null, presetId = '') {
  if (tournament?.rounds?.length) {
    const r0 = tournament.rounds[0].slice(0, 4);
    const slots = r0.flatMap(m => [
      {name: m.teamA?.name || 'TBD', art: m.teamA?.art || TRAINERS.find(t => t.name === m.teamA?.name)?.art || 'red'},
      {name: m.teamB?.name || 'TBD', art: m.teamB?.art || TRAINERS.find(t => t.name === m.teamB?.name)?.art || 'blue'}
    ]);
    while (slots.length < 8) slots.push({name: 'CHALLENGER', art: 'red'});
    const activeIdx = Math.max(0, r0.findIndex(m => !m.winner));
    const winnerEntry = slots[activeIdx * 2 + winner];
    const nextPair = slots[((activeIdx + 1) % 4) * 2] && slots[((activeIdx + 1) % 4) * 2 + 1]
      ? `${slots[((activeIdx + 1) % 4) * 2].name} VS ${slots[((activeIdx + 1) % 4) * 2 + 1].name}`
      : 'SEMIFINALS';
    return {
      title: tournament.theme === 'youtubers' ? 'THE YOUTUBER TOURNAMENT' : 'CHAMPIONSHIP TOURNAMENT',
      slots,
      matchIndex: activeIdx,
      winnerSide: winner,
      winnerEntry,
      footerMain: `${winnerEntry.name} ADVANCES TO THE SEMIFINALS!`,
      footerSub: `NEXT: ${nextPair}`
    };
  }

  // Preset / Cup 8-player YouTuber Tournament bracket!
  const entries = YOUTUBER_BRACKET_IDS.map(id => {
    const t = TRAINERS.find(x => x.id === id);
    return {id: t.id, name: t.name, art: t.art};
  });
  const p0 = trainerFor(view, 0), p1 = trainerFor(view, 1);
  let matchIndex = 0;
  if (presetId === 'pchal-wolfey') matchIndex = 1;
  else if (presetId === 'odd1sout-ludwig') matchIndex = 2;
  else if (presetId === 'smallant-flygonhg') matchIndex = 3;
  else {
    // Place current trainers into the active Quarterfinal slot!
    entries[0] = {id: p0.id, name: p0.name, art: p0.art};
    entries[1] = {id: p1.id, name: p1.name, art: p1.art};
  }
  const winnerEntry = entries[matchIndex * 2 + winner];
  const nextIdx = (matchIndex + 1) % 4;
  const isYoutube = YOUTUBER_BRACKET_IDS.includes(p0.id) || YOUTUBER_BRACKET_IDS.includes(p1.id);
  return {
    title: isYoutube ? 'THE YOUTUBER TOURNAMENT' : 'CHAMPION CUP BRACKET',
    slots: entries,
    matchIndex,
    winnerSide: winner,
    winnerEntry,
    footerMain: `${winnerEntry.name} ADVANCES TO THE SEMIFINALS!`,
    footerSub: `NEXT: ${entries[nextIdx * 2].name} VS ${entries[nextIdx * 2 + 1].name}`
  };
}

export async function playBracketOutro({view, audio, model, wait, valid}) {
  // Ensure all 8 portrait arts in the bracket are loaded!
  for (const s of model.slots) {
    if (s?.art && !view.images['trainer-art-' + s.art]) {
      view.load?.('trainer-art-' + s.art, 'assets/trainers/' + s.art + '.png');
    }
  }
  const state = {kind: 'bracket', start: view.presentationTime, model, motion: view.cinematic !== false};
  const prev = view.phaseTransition;
  view.bracketOutro = state;
  view.phaseTransition = true;
  audio?.cue?.('bracket-fanfare', 0.78);
  try {
    await wait(3200);
    return valid();
  } finally {
    if (view.bracketOutro === state) {
      view.bracketOutro = null;
      view.phaseTransition = prev;
    }
  }
}

export function drawBracketOutro(c, view) {
  const s = view.bracketOutro;
  if (!s) return false;
  const age = Math.max(0, (view.presentationTime || 0) - s.start);
  const fadeIn = clamp(age / 0.28, 0, 1);
  const advance = clamp((age - 0.75) / 0.45, 0, 1);
  const m = s.model;

  c.save();
  c.globalAlpha = fadeIn;
  c.imageSmoothingEnabled = false;

  // Royal navy card with double gold tournament border (exact reel 2:53 look!)
  c.fillStyle = '#0d1428';
  c.fillRect(0, 0, 540, 960);
  c.fillStyle = '#182449';
  c.fillRect(22, 68, 496, 824);
  c.strokeStyle = '#e5bc54';
  c.lineWidth = 4;
  c.strokeRect(22, 68, 496, 824);
  c.strokeStyle = '#0b1020';
  c.lineWidth = 2;
  c.strokeRect(27, 73, 486, 814);

  // Subtle floating gold sparkles
  if (s.motion) {
    for (let i = 0; i < 14; i++) {
      const sx = 42 + ((i * 73) % 456);
      const sy = 110 + ((i * 113 - age * 18) % 720 + 720) % 720;
      c.fillStyle = i % 2 ? '#ffe680' : '#9ab8ff';
      c.fillRect(sx, sy, 3, 3);
    }
  }

  // Gold header banner
  c.fillStyle = '#111830';
  c.fillRect(74, 52, 392, 36);
  c.strokeStyle = '#e5bc54';
  c.lineWidth = 2.5;
  c.strokeRect(74, 52, 392, 36);
  c.fillStyle = '#ffe588';
  c.font = '900 16px "Space Grotesk", Inter, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('👑  ' + m.title + '  👑', 270, 70, 370);

  // Quarterfinal coordinates: Top-Left (0,1), Top-Right (2,3), Bottom-Left (4,5), Bottom-Right (6,7)
  const qW = 74, qH = 74;
  const pairs = [
    [{x: 46, y: 118}, {x: 158, y: 118}, {sx: 102, sy: 236}],   // QF 0 -> SF 0
    [{x: 308, y: 118}, {x: 420, y: 118}, {sx: 364, sy: 236}],  // QF 1 -> SF 1
    [{x: 46, y: 696}, {x: 158, y: 696}, {sx: 102, sy: 576}],   // QF 2 -> SF 2
    [{x: 308, y: 696}, {x: 420, y: 696}, {sx: 364, sy: 576}]   // QF 3 -> SF 3
  ];
  const finals = [{x: 233, y: 334}, {x: 233, y: 478}];

  // Connector lines
  c.strokeStyle = '#4e5d88';
  c.lineWidth = 2.5;
  pairs.forEach(([a, b, sf], idx) => {
    const midX = sf.sx + qW / 2;
    const isTop = idx < 2;
    const yJoin = isTop ? a.y + qH + 18 : a.y - 18;
    c.beginPath();
    c.moveTo(a.x + qW / 2, isTop ? a.y + qH : a.y);
    c.lineTo(a.x + qW / 2, yJoin);
    c.lineTo(b.x + qW / 2, yJoin);
    c.lineTo(b.x + qW / 2, isTop ? b.y + qH : b.y);
    c.moveTo(midX, yJoin);
    c.lineTo(midX, isTop ? sf.sy : sf.sy + qH);
    c.stroke();

    // SF -> Final connector
    const fin = finals[isTop ? 0 : 1];
    const sfJoinY = isTop ? sf.sy + qH + 14 : sf.sy - 14;
    c.beginPath();
    c.moveTo(midX, isTop ? sf.sy + qH : sf.sy);
    c.lineTo(midX, sfJoinY);
    c.lineTo(270, sfJoinY);
    c.lineTo(270, isTop ? fin.y : fin.y + qH);
    c.stroke();
  });

  // Highlight active advancing path in bright gold!
  if (advance > 0) {
    const [a, b, sf] = pairs[m.matchIndex];
    const winBox = m.winnerSide === 0 ? a : b;
    const isTop = m.matchIndex < 2;
    const yJoin = isTop ? a.y + qH + 18 : a.y - 18;
    c.strokeStyle = '#ffe066';
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(winBox.x + qW / 2, isTop ? winBox.y + qH : winBox.y);
    c.lineTo(winBox.x + qW / 2, yJoin);
    c.lineTo(sf.sx + qW / 2, yJoin);
    c.lineTo(sf.sx + qW / 2, isTop ? sf.sy : sf.sy + qH);
    c.stroke();
  }

  // Draw Quarterfinal & Semifinal portrait boxes + VS badges
  pairs.forEach(([a, b, sf], idx) => {
    const active = idx === m.matchIndex;
    const elim0 = active && age > 0.45 && m.winnerSide === 1;
    const elim1 = active && age > 0.45 && m.winnerSide === 0;
    drawPortraitSlot(c, view, a.x, a.y, qW, qH, m.slots[idx * 2], elim0, active && m.winnerSide === 0);
    drawPortraitSlot(c, view, b.x, b.y, qW, qH, m.slots[idx * 2 + 1], elim1, active && m.winnerSide === 1);
    if (active && age < 0.75) {
      c.fillStyle = '#ffe066';
      c.font = 'italic 900 18px "Space Grotesk", Inter, sans-serif';
      c.fillText('VS', (a.x + qW + b.x) / 2, a.y + qH / 2);
    }
    const sfEntry = active && advance >= 0.85 ? m.winnerEntry : null;
    drawPortraitSlot(c, view, sf.sx, sf.sy, qW, qH, sfEntry, false, !!sfEntry);
  });

  // Draw Finals '?' boxes & 3 Golden Trophies in the center row!
  drawPortraitSlot(c, view, finals[0].x, finals[0].y, qW, qH, null);
  drawPortraitSlot(c, view, finals[1].x, finals[1].y, qW, qH, null);

  c.fillStyle = '#10162b';
  c.strokeStyle = '#e5bc54';
  c.lineWidth = 2.5;
  c.strokeRect(228, 414, 84, 56);
  c.fillRect(228, 414, 84, 56);
  drawTrophy(c, 270, 442, 1.15, true);
  drawTrophy(c, 108, 442, 1.05, false);
  drawTrophy(c, 432, 442, 1.05, false);

  // Advancing footer callout banner!
  if (age > 0.9) {
    const fa = clamp((age - 0.9) / 0.3, 0, 1);
    c.globalAlpha = fadeIn * fa;
    c.fillStyle = '#10172e';
    c.fillRect(46, 804, 448, 58);
    c.strokeStyle = '#ffe066';
    c.lineWidth = 2;
    c.strokeRect(46, 804, 448, 58);
    c.fillStyle = '#ffe680';
    c.font = '900 16px "Space Grotesk", Inter, sans-serif';
    c.fillText(m.footerMain, 270, 825, 428);
    c.fillStyle = '#ffffff';
    c.font = '800 13px "Space Grotesk", Inter, sans-serif';
    c.fillText(m.footerSub, 270, 846, 428);
  }

  c.restore();
  return true;
}
