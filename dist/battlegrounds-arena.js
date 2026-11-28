import {crowdPose} from './crowd-motion.js?v=116';
import {stadiumPulse} from './trainer-arena-life.js?v=116';
import {trainerFor} from './trainer-rosters.js?v=116';
import {trainerStancesFor} from './arena-layout.js?v=116';
import {colors} from './engine.js?v=116';

export const BATTLEGROUNDS_CROWD_NPCS = [
  'boy','lass','cooltrainer_m','cooltrainer_f','gentleman','sitting_boy','cameraman','gym_guy',
  'old_man_1','woman_1','woman_2','beauty','black_belt','hiker','scientist','rocker','sailor','picnicker','camper',
  'lorelei','bruno','agatha','misty-gen3','brock-gen3'
];

const CROWD_CAMEO_MONS = [
  {x: 270, y: 170, id: 7, scale: 0.78, braden: true},
  {x: 78, y: 172, id: 25, scale: 0.72},
  {x: 458, y: 172, id: 133, scale: 0.72},
  {x: 158, y: 904, id: 54, scale: 0.74},
  {x: 388, y: 904, id: 1, scale: 0.72},
  {x: 20, y: 392, id: 25, scale: 0.7},
  {x: 520, y: 618, id: 133, scale: 0.7}
];

const CELL = 6, OX = 48, OY = 202, COLS = 74, ROWS = 109;
const CENTER_COL = 37, CENTER_ROW = 54, CIRCLE_R = 11.2;

function drawLedDot(c, gx, gy, color) {
  c.fillStyle = color;
  c.fillRect(gx + 1, gy + 1, 4, 4);
}

// Sleek stadium trainer command platform flush with north & south baselines
function drawTrainerCommandDeck(c, x, yTop, w, h, isBottom, accent, activeGlow = 0) {
  c.save();
  const x0 = Math.round(x - w / 2), x1 = Math.round(x + w / 2);
  const y0 = Math.round(yTop), y1 = Math.round(yTop + h);

  // Dark matte technical platform recessed cleanly into the LED court
  c.fillStyle = '#0a0f22';
  c.fillRect(x0, y0, w, h);

  // Subtle diagonal carbon-tech scanlines inside deck
  c.fillStyle = '#131d3d';
  for (let py = y0 + 4; py < y1 - 2; py += 6) {
    c.fillRect(x0 + 4, py, w - 8, 2);
  }

  // Crisp open-ended court crease (opens toward center of battlefield)
  c.strokeStyle = '#364f8c';
  c.lineWidth = 2;
  c.beginPath();
  if (isBottom) {
    c.moveTo(x0, y1); c.lineTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1);
  } else {
    c.moveTo(x0, y0); c.lineTo(x0, y1); c.lineTo(x1, y1); c.lineTo(x1, y0);
  }
  c.stroke();

  // Bright LED corner brackets (team-colored!)
  c.strokeStyle = accent;
  c.lineWidth = 2.5;
  const bl = 11;
  c.beginPath();
  if (isBottom) {
    c.moveTo(x0, y0 + bl); c.lineTo(x0, y0); c.lineTo(x0 + bl, y0);
    c.moveTo(x1 - bl, y0); c.lineTo(x1, y0); c.lineTo(x1, y0 + bl);
  } else {
    c.moveTo(x0, y1 - bl); c.lineTo(x0, y1); c.lineTo(x0 + bl, y1);
    c.moveTo(x1 - bl, y1); c.lineTo(x1, y1); c.lineTo(x1, y1 - bl);
  }
  c.stroke();

  // Illuminated holo-pad ring directly under trainer's feet!
  const footY = isBottom ? y1 - 8 : y1 - 12;
  const alpha = 0.38 + activeGlow * 0.45;
  c.globalAlpha = alpha;
  c.strokeStyle = accent;
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(x, footY, 22 + activeGlow * 4, 7 + activeGlow * 1.5, 0, 0, Math.PI * 2);
  c.stroke();
  c.globalAlpha = alpha * 0.45;
  c.fillStyle = accent;
  c.beginPath();
  c.ellipse(x, footY, 15, 4.5, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

export function drawBattlegroundsSurface(c, view = {}) {
  c.save();
  c.imageSmoothingEnabled = false;

  // Deep stadium navy background
  c.fillStyle = '#090d1c';
  c.fillRect(0, 0, 540, 960);

  // North & South tiered royal-blue stadium bleachers
  for (let row = 0; row < 4; row++) {
    const ny = 16 + row * 36;
    c.fillStyle = row % 2 ? '#152244' : '#192952';
    c.fillRect(0, ny, 540, 34);
    c.fillStyle = '#2b447d';
    c.fillRect(0, ny + 32, 540, 2);
  }
  for (let row = 0; row < 3; row++) {
    const sy = 868 + row * 30;
    c.fillStyle = row % 2 ? '#152244' : '#192952';
    c.fillRect(0, sy, 540, 28);
    c.fillStyle = '#2b447d';
    c.fillRect(0, sy, 540, 2);
  }

  // Left & Right tiered bleachers
  c.fillStyle = '#142040';
  c.fillRect(0, 160, 42, 710);
  c.fillRect(498, 160, 42, 710);
  c.fillStyle = '#243a70';
  c.fillRect(19, 160, 2, 710);
  c.fillRect(519, 160, 2, 710);

  // Royal-blue stadium perimeter walls & lit entrance bays
  c.fillStyle = '#1e356e';
  c.fillRect(36, 182, 468, 18);
  c.fillRect(36, 858, 468, 18);
  c.fillRect(34, 182, 12, 694);
  c.fillRect(494, 182, 12, 694);

  c.strokeStyle = '#4c7be0';
  c.lineWidth = 3;
  c.strokeRect(43.5, 197.5, 453, 663);
  c.strokeStyle = '#101830';
  c.lineWidth = 2;
  c.strokeRect(46, 200, 448, 658);

  for (const bx of [118, 408]) {
    c.fillStyle = '#7bb4ff';
    c.fillRect(bx - 22, 162, 44, 20);
    c.fillStyle = '#dff2ff';
    c.fillRect(bx - 16, 166, 32, 14);
    c.fillStyle = '#7bb4ff';
    c.fillRect(bx - 22, 876, 44, 18);
    c.fillStyle = '#dff2ff';
    c.fillRect(bx - 16, 878, 32, 12);
  }
  for (const tx of [196, 270, 344]) {
    c.strokeStyle = '#9a6bff';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(tx - 10, 180); c.lineTo(tx, 166); c.lineTo(tx + 10, 180); c.closePath(); c.stroke();
    c.beginPath();
    c.moveTo(tx - 10, 876); c.lineTo(tx, 890); c.lineTo(tx + 10, 876); c.closePath(); c.stroke();
  }

  // Dark LED matrix substrate inside court
  c.fillStyle = '#070914';
  c.fillRect(47, 201, 446, 656);

  // Base static LED matrix grid
  for (let r = 0; r < ROWS; r++) {
    const gy = OY + r * CELL;
    const dy = r - CENTER_ROW;
    for (let col = 0; col < COLS; col++) {
      const gx = OX + col * CELL;
      const dx = col - CENTER_COL;
      const dist = Math.hypot(dx, dy);

      const isOuterBorder = r === 1 || r === ROWS - 2 || col === 1 || col === COLS - 2;
      const isCenterLine = r === CENTER_ROW && col > 1 && col < COLS - 2;
      const isCenterCircle = Math.abs(dist - CIRCLE_R) < 0.62;

      if (isOuterBorder || isCenterLine || isCenterCircle) {
        drawLedDot(c, gx, gy, '#d8e4fc');
        continue;
      }
      if (dist < 6.0) {
        const g = 1 - dist / 6.0;
        const rr = Math.round(44 + g * 120), gg = Math.round(46 + g * 126), bb = Math.round(98 + g * 116);
        drawLedDot(c, gx, gy, `rgb(${rr},${gg},${bb})`);
        continue;
      }
      const v = (Math.sin(col * 0.14 + r * 0.09) + Math.cos(col * 0.09 - r * 0.12)) * 0.5;
      const rr = Math.round(28 + Math.max(0, v) * 24);
      const gg = Math.round(20 + Math.max(0, -v) * 16);
      const bb = Math.round(68 + Math.max(0, -v) * 34 + Math.max(0, v) * 18);
      drawLedDot(c, gx, gy, `rgb(${rr},${gg},${bb})`);
    }
  }

  // Sleek recessed trainer command platforms (when trainers are present)
  if (!view.pokemonOnly) {


  }

  c.restore();
}

// 60fps live ground LED animations drawn in world-space behind the fighters!
export function drawBattlegroundsLiveLEDs(c, view) {
  if (view.arena !== 'battlegrounds') return;
  const time = view.cinematic ? (view.clock || 0) : 0;
  const pulse = stadiumPulse(view);

  c.save();
  c.imageSmoothingEnabled = false;
  c.beginPath();
  c.rect(47, 201, 446, 656);
  c.clip();

  if (view.cinematic) {
    // 1. Live animated diagonal plasma waves + beat equalizer bars across individual 4x4 LED pixels!
    const atkType = view.trainerAttack?.move?.type;
    const themeHex = atkType && colors[atkType] ? colors[atkType] : null;
    for (let r = 2; r < ROWS - 2; r += 2) {
      const gy = OY + r * CELL;
      const dy = r - CENTER_ROW;
      for (let col = 2; col < COLS - 2; col += 2) {
        // Skip trainer deck zones so decks stay crisp
        if (!view.pokemonOnly && col >= 30 && col <= 44 && (r <= 11 || r >= ROWS - 11)) continue;
        const dx = col - CENTER_COL;
        const dist = Math.hypot(dx, dy);
        if (Math.abs(dist - CIRCLE_R) < 0.9 || r === CENTER_ROW) continue;

        const w1 = Math.sin(col * 0.16 - time * 2.8 + r * 0.08);
        const w2 = Math.sin(dist * 0.28 - time * 3.6);
        const energy = (w1 * 0.55 + w2 * 0.45);
        if (energy > 0.32) {
          const intensity = Math.min(1, (energy - 0.32) * 1.45 + pulse * 0.35);
          c.globalAlpha = intensity * 0.58;
          c.fillStyle = themeHex && energy > 0.68 ? themeHex : (r + col) % 4 === 0 ? '#58a6ff' : '#8b5cf6';
          c.fillRect(OX + col * CELL + 1, gy + 1, 4, 4);
        }
      }
    }

    // 2. Chasing neon LED dots along outer court border & center circle!
    c.globalAlpha = 0.92;
    const head = Math.floor(time * 28);
    for (let i = 0; i < 24; i++) {
      const a = ((i / 24) * Math.PI * 2) + time * 1.8;
      const cc = Math.round(CENTER_COL + Math.cos(a) * CIRCLE_R);
      const cr = Math.round(CENTER_ROW + Math.sin(a) * CIRCLE_R);
      drawLedDot(c, OX + cc * CELL, OY + cr * CELL, i % 3 === 0 ? '#ffffff' : '#7ee8fa');
    }
    for (let k = 0; k < 16; k++) {
      const pCol = 2 + ((head + k * 9) % (COLS - 4));
      drawLedDot(c, OX + pCol * CELL, OY + 1 * CELL, k % 2 ? '#7ee8fa' : '#c4b5fd');
      drawLedDot(c, OX + (COLS - 1 - pCol) * CELL, OY + (ROWS - 2) * CELL, k % 2 ? '#ff9b85' : '#7ee8fa');
    }

    // 3. Expanding pixelated LED shockwave rings on active impacts!
    for (const react of (view.arenaReactions || [])) {
      const age = time - react.start;
      if (age < 0 || age > 1.1) continue;
      const radCells = (age / 1.1) * 34;
      const rCol = Math.round((react.x - OX) / CELL);
      const rRow = Math.round((react.y - OY) / CELL);
      c.globalAlpha = (1 - age / 1.1) * 0.85;
      const ringColor = react.color || '#ffe680';
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const gc = Math.round(rCol + Math.cos(a) * radCells);
        const gr = Math.round(rRow + Math.sin(a) * radCells);
        if (gc > 1 && gc < COLS - 2 && gr > 1 && gr < ROWS - 2) {
          drawLedDot(c, OX + gc * CELL, OY + gr * CELL, ringColor);
        }
      }
    }

    // 4. Live LED footpad glow beneath each active Pokémon on the court!
    for (const p of (view.fighters || [])) {
      if (p.reserve || p.benched || p.hp <= 0 || !p.pos || p.entranceHidden) continue;
      const pc = Math.round((p.pos.x - OX) / CELL);
      const pr = Math.round((p.pos.y + 14 - OY) / CELL);
      const padCol = p.charge && p.aura ? p.aura : p.team === 0 ? '#ff7b72' : '#58b8ff';
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -3; dc <= 3; dc++) {
          const d = Math.hypot(dc * 0.8, dr * 1.2);
          if (d > 2.6) continue;
          const gc = pc + dc, gr = pr + dr;
          if (gc > 1 && gc < COLS - 2 && gr > 1 && gr < ROWS - 2) {
            c.globalAlpha = (1 - d / 2.8) * 0.72;
            drawLedDot(c, OX + gc * CELL, OY + gr * CELL, padCol);
          }
        }
      }
    }
  }

  // Re-stamp sleek trainer command decks with live active command glow!
  c.globalAlpha = 1;
  if (!view.pokemonOnly) {
    const t0Active = view.cinematic && (view.trainerRecall?.team === 0 || (view.trainerAttack?.actor?.team === 0 && !view.trainerAttack.result)) ? 1 : pulse * 0.5;
    const t1Active = view.cinematic && (view.trainerRecall?.team === 1 || (view.trainerAttack?.actor?.team === 1 && !view.trainerAttack.result)) ? 1 : pulse * 0.5;


  }

  c.restore();
}

function drawNpcSprite(c, image, x, feetY, frame = 0, scale = 1.05, mirror = false, tilt = 0) {
  if (!image?.width) return;
  const maxFrames = Math.max(1, Math.floor(image.width / 16));
  const fx = Math.min(frame, maxFrames - 1) * 16;
  c.save();
  c.imageSmoothingEnabled = false;
  c.translate(Math.round(x), Math.round(feetY));c.rotate(tilt);
  if (mirror) c.scale(-1, 1);
  c.drawImage(image, fx, 0, Math.min(16, image.width), Math.min(32, image.height), -8 * scale, -32 * scale, 16 * scale, 32 * scale);
  c.restore();
}

function drawCameoPokemon(c, view, mon, time, pulse) {
  const img = view.images?.['classic-front-' + mon.id];
  if (img?.width) {
    const hop = view.cinematic ? Math.abs(Math.sin(time * 3.4 + mon.x)) * (1.2 + pulse * 2.5) : 0;
    const size = Math.round(36 * mon.scale);
    c.save();
    c.imageSmoothingEnabled = false;
    c.drawImage(img, Math.round(mon.x - size / 2), Math.round(mon.y - size - hop), size, size);
    c.restore();
  }
}

// Jaiden's sleeping Furret + Ari bird companion tucked cleanly beside the trainer deck!
export function drawSleepingFurretCompanion(c, view, box) {
  const time = view.cinematic ? (view.clock || 0) : 0;
  const breathe = view.cinematic ? Math.sin(time * 2.2) * 0.7 : 0;
  const fx = box.feet.x - 68, fy = box.feet.y - 4;
  c.save();
  c.imageSmoothingEnabled = false;
  c.globalAlpha = 0.35;
  c.fillStyle = '#050814';
  c.beginPath();
  c.ellipse(fx, fy + 3, 24, 5.5, 0, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;

  const by = Math.round(fy - breathe);
  c.fillStyle = '#18141c';
  c.fillRect(fx - 22, by - 9, 44, 11);
  c.fillRect(fx - 26, by - 7, 5, 8);
  c.fillStyle = '#f5e6c8';
  c.fillRect(fx - 21, by - 8, 42, 9);
  c.fillStyle = '#8c583a';
  c.fillRect(fx - 25, by - 6, 6, 6);
  c.fillRect(fx - 15, by - 8, 5, 8);
  c.fillRect(fx - 4, by - 8, 6, 8);
  c.fillRect(fx + 7, by - 8, 5, 8);
  c.fillStyle = '#f5e6c8';
  c.fillRect(fx + 14, by - 8, 8, 8);
  c.fillStyle = '#8c583a';
  c.fillRect(fx + 15, by - 11, 3, 3); c.fillRect(fx + 19, by - 11, 3, 3);
  c.fillStyle = '#2a1c18';
  c.fillRect(fx + 17, by - 4, 3, 1);

  const ariHop = view.cinematic ? Math.round(Math.abs(Math.sin(time * 3.8)) * 1) : 0;
  const ax = fx - 2, ay = by - 9 - ariHop;
  c.fillStyle = '#141820'; c.fillRect(ax - 4, ay - 8, 8, 8);
  c.fillStyle = '#38b07c'; c.fillRect(ax - 3, ay - 7, 6, 6);
  c.fillStyle = '#2d84b8'; c.fillRect(ax - 3, ay - 4, 3, 3);
  c.fillStyle = '#f2c66d'; c.fillRect(ax + 3, ay - 5, 2, 2);
  c.restore();
}

export function drawBattlegroundsCrowd(c, view) {
  const time = view.cinematic ? (view.clock || 0) : 0;
  const pulse = stadiumPulse(view);
  const pool = BATTLEGROUNDS_CROWD_NPCS;
  c.save();
  c.imageSmoothingEnabled = false;

  // North stands
  c.save();
  c.beginPath();
  c.rect(0, 56, 540, 128);
  c.clip();
  for (let row = 0; row < 3; row++) {
    const baseY = 108 + row * 34;
    for (let i = 0; i < 24; i++) {
      const x = 14 + i * 22.2 + (row % 2 ? 6 : 0);
      if (row === 2 && Math.abs(x - 270) < 16) continue;
      if (Math.abs(x - 118) < 16 || Math.abs(x - 408) < 16) continue;
      const pose=crowdPose(view,i+row*24,0,pulse),img=view.images?.['npc-'+pool[pose.type%pool.length]];
      drawNpcSprite(c,img,x+pose.sway,baseY-pose.hop,pose.frame,1.14,false,pose.tilt);
    }
  }
  drawCameoPokemon(c, view, CROWD_CAMEO_MONS[0], time, pulse);
  drawCameoPokemon(c, view, CROWD_CAMEO_MONS[1], time, pulse);
  drawCameoPokemon(c, view, CROWD_CAMEO_MONS[2], time, pulse);
  c.restore();

  // South stands
  c.save();
  c.beginPath();
  c.rect(0, 868, 540, 92);
  c.clip();
  for (let row = 0; row < 3; row++) {
    const baseY = 906 + row * 25;
    for (let i = 0; i < 25; i++) {
      const x = 10 + i * 21.6 + (row % 2 ? 5 : 0);
      const pose=crowdPose(view,i+row*25,1,pulse),img=view.images?.['npc-'+pool[pose.type%pool.length]];
      drawNpcSprite(c,img,x+pose.sway,baseY-pose.hop,pose.frame,1.16,false,pose.tilt);
    }
  }
  drawCameoPokemon(c, view, CROWD_CAMEO_MONS[3], time, pulse);
  drawCameoPokemon(c, view, CROWD_CAMEO_MONS[4], time, pulse);
  c.restore();

  // Left & Right sideline stands
  for (const side of [0, 1]) {
    c.save();
    c.beginPath();
    c.rect(side ? 500 : 0, 186, 40, 684);
    c.clip();
    for (let col = 0; col < 2; col++) {
      const x = side ? (511 + col * 17) : (12 + col * 17);
      for (let i = 0; i < 25; i++) {
        const y = 214 + i * 26.5 + (col % 2 ? 8 : 0);
        const pose=crowdPose(view,i+col*25,2+side,pulse),img=view.images?.['npc-'+pool[pose.type%pool.length]];
        drawNpcSprite(c,img,x+pose.sway,y-pose.hop,pose.frame,1.12,side===0,pose.tilt);
      }
    }
    c.restore();
  }
  drawCameoPokemon(c, view, CROWD_CAMEO_MONS[5], time, pulse);
  drawCameoPokemon(c, view, CROWD_CAMEO_MONS[6], time, pulse);

  // Camera flashes
  if (view.cinematic) {
    const count = view.trainerOutro || pulse > 0.3 ? 14 : 7;
    for (let i = 0; i < count; i++) {
      const q = Math.max(0, Math.sin(time * (view.trainerOutro ? 3.2 : 1.9) + i * 2.3)) ** 20;
      if (q < 0.08) continue;
      c.globalAlpha = q * 0.75;
      c.fillStyle = '#ffffff';
      const zone = i % 4;
      const fx = zone === 0 ? 30 + (i * 67) % 480 : zone === 1 ? 30 + (i * 83) % 480 : zone === 2 ? 8 + (i * 11) % 24 : 508 + (i * 13) % 24;
      const fy = zone === 0 ? 84 + (i * 19) % 82 : zone === 1 ? 882 + (i * 17) % 62 : 210 + (i * 97) % 620;
      c.fillRect(fx - 2, fy - 2, 4, 4);
    }
    c.globalAlpha = 1;
  }

  if (!view.pokemonOnly) {
    const stances = trainerStancesFor(view);
    for (const [team, box] of stances.entries()) {
      const person = trainerFor(view, team);
      if (person?.id === 'jaiden' || person?.companion === 'furret') {
        drawSleepingFurretCompanion(c, view, box, team);
      }
    }
  }

  c.restore();
}
