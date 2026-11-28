const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;

export const DRAIN_MOVES = new Set(['giga-drain', 'drain-punch', 'leech-life', 'draining-kiss']);

const BLADE_STYLES = {
  'dragon-claw': {primary: '#5ce1e6', secondary: '#8b5cf6', count: 3, mode: 'claws'},
  'shadow-claw': {primary: '#b47cff', secondary: '#1c1033', count: 3, mode: 'claws'},
  'crush-claw':  {primary: '#fff3d1', secondary: '#e63946', count: 3, mode: 'claws'},
  'metal-claw':  {primary: '#eef6ff', secondary: '#7b8fa8', count: 3, mode: 'claws'},
  'leaf-blade':  {primary: '#80ed99', secondary: '#22577a', count: 2, mode: 'crescent'},
  'psycho-cut':  {primary: '#ff70a6', secondary: '#c77dff', count: 2, mode: 'crescent'},
  'night-slash': {primary: '#c77dff', secondary: '#0b0914', count: 1, mode: 'void-split'},
  'x-scissor':   {primary: '#d9ed92', secondary: '#52b788', count: 2, mode: 'x-cross'},
  'cross-poison':{primary: '#e0aaff', secondary: '#7b2cbf', count: 2, mode: 'x-cross'},
  'cross-chop':  {primary: '#ffd166', secondary: '#ef476f', count: 2, mode: 'x-cross'},
  'razor-shell': {primary: '#90e0ef', secondary: '#0077b6', count: 2, mode: 'crescent'}
};

export const BATTLEGROUNDS_MOVES = new Set([
  'ice-punch','brick-break','blaze-kick','frenzy-plant','shadow-ball','shadow-punch',
  'night-shade','psychic','tri-attack','seismic-toss','focus-punch','revenge',
  'leech-seed','sleep-powder','double-team','lock-on','confuse-ray','will-o-wisp',
  'poison-gas','calm-mind','belly-drum','giga-drain','drain-punch','leech-life','draining-kiss',
  'thunder-wave','electro-ball','discharge','wild-charge','volt-tackle',
  'flare-blitz','flame-charge','fire-blast','heat-wave','lava-plume',
  'aura-sphere','focus-blast','sludge-bomb','gunk-shot','venoshock',
  'moonblast','dazzling-gleam','energy-ball','seed-bomb',
  'stone-edge','rock-tomb','air-slash','air-cutter',
  'iron-tail','meteor-mash','flash-cannon','bullet-punch',
  ...Object.keys(BLADE_STYLES)
]);

export function queueBattlegroundsAttackVfx(view, a, from, to) {
  if (!view.trainerMode) return false;
  const name = a.move?.name;
  if (!BATTLEGROUNDS_MOVES.has(name)) return false;

  if (BLADE_STYLES[name]) {
    view.addFx('bg-elemental-blade', from, to, BLADE_STYLES[name].primary, 420, {blade: BLADE_STYLES[name], miss: !!a.dodge});
    return false;
  }
  if (name === 'ice-punch') {
    view.addFx('bg-ice-punch', from, to, '#9beeff', 460, {miss: !!a.dodge});
    view.terrainAudio?.cue?.('ice-crystal', 0.72);
    return false;
  }
  if (name === 'brick-break') {
    view.addFx('bg-brick-break', from, to, '#d96b43', 440, {miss: !!a.dodge});
    return false;
  }
  if (name === 'blaze-kick') {
    view.addFx('bg-blaze-kick', from, to, '#ff7b29', 480, {caster: a.actor, miss: !!a.dodge});
    return false;
  }
  if (name === 'flare-blitz' || name === 'flame-charge') {
    view.addFx('bg-flare-blitz', from, to, '#ff5400', 480, {caster: a.actor, behindFighters: false});
    return false;
  }
  if (name === 'fire-blast') {
    view.addFx('bg-fire-blast', from, to, '#ff6d00', 560, {miss: !!a.dodge});
    return true;
  }
  if (name === 'heat-wave' || name === 'lava-plume') {
    view.addFx('bg-lava-plume', from, to, '#ff5400', 560, {caster: a.actor, miss: !!a.dodge});
    return true;
  }
  if (name === 'electro-ball') {
    view.addFx('bg-electro-ball', from, to, '#ffe600', 480, {miss: !!a.dodge});
    return true;
  }
  if (name === 'discharge' || name === 'wild-charge' || name === 'volt-tackle') {
    view.addFx('bg-discharge', a.actor.pos, to, '#ffe64d', 500, {caster: a.actor, contact: name !== 'discharge'});
    return name === 'discharge';
  }
  if (name === 'frenzy-plant') {
    view.addFx('bg-frenzy-plant', from, to, '#7c5836', 680, {miss: !!a.dodge});
    view.terrainAudio?.cue?.('frenzy-roots', 0.8);
    return true;
  }
  if (name === 'shadow-ball') {
    view.addFx('bg-shadow-ball', from, to, '#8b4ce8', 420, {miss: !!a.dodge});
    return true;
  }
  if (name === 'shadow-punch') {
    view.addFx('bg-shadow-punch', from, to, '#6c4ea8', 460, {miss: !!a.dodge});
    return false;
  }
  if (name === 'night-shade') {
    view.addFx('bg-night-shade', from, to, '#161124', 560, {caster: a.actor, victim: a.dodge ? null : a.target, behindFighters: true});
    return true;
  }
  if (name === 'psychic') {
    view.addFx('bg-psychic', from, to, '#ff6ec7', 520, {caster: a.actor, victim: a.dodge ? null : a.target});
    view.terrainAudio?.cue?.('psychic-grip', 0.72);
    return true;
  }
  if (name === 'aura-sphere' || name === 'focus-blast') {
    view.addFx('bg-aura-sphere', from, to, name === 'focus-blast' ? '#ff9f1c' : '#38bdf8', 450, {miss: !!a.dodge});
    return true;
  }
  if (name === 'sludge-bomb' || name === 'gunk-shot' || name === 'venoshock') {
    view.addFx('bg-sludge-bomb', from, to, '#9d4edd', 520, {miss: !!a.dodge});
    return true;
  }
  if (name === 'moonblast' || name === 'dazzling-gleam') {
    view.addFx('bg-moonblast', from, to, '#ff85c0', 540, {caster: a.actor, miss: !!a.dodge});
    return true;
  }
  if (name === 'energy-ball' || name === 'seed-bomb') {
    view.addFx('bg-energy-ball', from, to, '#80ed99', 440, {miss: !!a.dodge});
    return true;
  }
  if (name === 'stone-edge' || name === 'rock-tomb') {
    view.addFx('bg-stone-edge', from, to, '#d4a373', 540, {miss: !!a.dodge});
    return true;
  }
  if (name === 'air-slash' || name === 'air-cutter') {
    view.addFx('bg-air-slash', from, to, '#caf0f8', 430, {miss: !!a.dodge});
    return true;
  }
  if (name === 'iron-tail' || name === 'meteor-mash' || name === 'flash-cannon' || name === 'bullet-punch') {
    view.addFx('bg-steel-strike', from, to, '#e2eafc', 440, {beam: name === 'flash-cannon', miss: !!a.dodge});
    return name === 'flash-cannon';
  }
  if (name === 'tri-attack') {
    view.addFx('bg-tri-attack', from, to, '#ffe27a', 460, {miss: !!a.dodge});
    return true;
  }
  if (name === 'seismic-toss') {
    view.addFx('bg-seismic-toss', from, to, '#f2c166', 480, {miss: !!a.dodge});
    return false;
  }
  if (name === 'focus-punch' || name === 'revenge') {
    view.addFx('bg-focus-punch', from, to, name === 'revenge' ? '#ff5964' : '#ffe07d', 440, {caster: a.actor});
    return false;
  }
  if (DRAIN_MOVES.has(name)) {
    view.addFx('bg-leech-seed', to, from, name === 'draining-kiss' ? '#ff85c0' : '#6be885', 520, {drainOnly: true});
    return false;
  }
  return false;
}

export function queueBattlegroundsStatusVfx(view, a, audio) {
  const {actor, target, move} = a;
  const name = move.name;
  if (name === 'confuse-ray') {
    view.addFx('bg-confuse-ray', actor.pos, target.pos, '#c86bfa', 680);
    audio?.cue?.('confuse-ray', 0.75);
    return 520;
  }
  if (name === 'will-o-wisp') {
    view.addFx('bg-will-o-wisp', actor.pos, target.pos, '#5ce1ff', 640);
    return 480;
  }
  if (name === 'thunder-wave') {
    view.addFx('anime-electric', actor.pos, target.pos, '#ffe659', 500, {miss: false});
    return 420;
  }
  if (name === 'leech-seed') {
    view.addFx('bg-leech-seed', actor.pos, target.pos, '#7ae868', 700);
    audio?.cue?.('frenzy-roots', 0.55);
    return 480;
  }
  if (name === 'sleep-powder' || name === 'poison-gas') {
    view.addFx(name === 'poison-gas' ? 'bg-poison-gas' : 'bg-sleep-powder', actor.pos, target.pos, name === 'poison-gas' ? '#b458e8' : '#7ef29d', 680);
    return 460;
  }
  if (name === 'double-team') {
    view.addFx('bg-double-team', actor.pos, actor.pos, '#6c7a9c', 680, {behindFighters: true, fighter: actor});
    return 420;
  }
  if (name === 'lock-on') {
    view.addFx('bg-lock-on', actor.pos, target.pos, '#ff3b4e', 650, {victim: target});
    return 400;
  }
  if (name === 'calm-mind') {
    view.addFx('bg-calm-mind', actor.pos, actor.pos, '#ffe066', 680, {behindFighters: true, fighter: actor});
    return 440;
  }
  if (name === 'belly-drum') {
    view.addFx('bg-belly-drum', actor.pos, actor.pos, '#ff6b4a', 650, {fighter: actor});
    return 440;
  }
  return 280;
}

function drawCrystalSpike(c, x, y, angle, len, width) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.fillStyle = '#183854';
  c.beginPath();
  c.moveTo(-4, -width * 0.5 - 1.5); c.lineTo(len + 3, 0); c.lineTo(-4, width * 0.5 + 1.5); c.closePath(); c.fill();
  c.fillStyle = '#8ce8f8';
  c.beginPath();
  c.moveTo(0, -width * 0.5); c.lineTo(len, 0); c.lineTo(0, 0); c.closePath(); c.fill();
  c.fillStyle = '#48a8cb';
  c.beginPath();
  c.moveTo(0, 0); c.lineTo(len, 0); c.lineTo(0, width * 0.5); c.closePath(); c.fill();
  c.strokeStyle = '#eaffff';
  c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(2, -width * 0.24); c.lineTo(len * 0.85, 0); c.stroke();
  c.restore();
}

export function drawBattlegroundsVfx(c, e, t) {
  if (!e.kind?.startsWith('bg-')) return false;
  const fade = Math.min(1, (1 - t) * 4.5);
  const dx = e.to.x - e.from.x, dy = e.to.y - e.from.y;
  const angle = Math.atan2(dy, dx);
  c.save();
  c.imageSmoothingEnabled = false;
  c.globalAlpha = fade;

  switch (e.kind) {
    case 'bg-elemental-blade': {
      const b = e.blade || {primary: '#5ce1e6', secondary: '#8b5cf6', mode: 'claws'};
      const cx = e.to.x, cy = e.to.y - 10;
      const sweep = clamp(t * 2.4, 0, 1);
      c.save();
      c.translate(cx, cy);
      c.rotate(angle);
      if (b.mode === 'x-cross') {
        for (const s of [-1, 1]) {
          c.strokeStyle = b.secondary; c.lineWidth = 10 * (1 - t * 0.4); c.lineCap = 'round';
          c.beginPath(); c.moveTo(-36, s * -34); c.lineTo(-36 + 74 * sweep, s * (-34 + 68 * sweep)); c.stroke();
          c.strokeStyle = b.primary; c.lineWidth = 4.5 * (1 - t * 0.4);
          c.beginPath(); c.moveTo(-36, s * -34); c.lineTo(-36 + 74 * sweep, s * (-34 + 68 * sweep)); c.stroke();
        }
      } else if (b.mode === 'void-split') {
        c.strokeStyle = '#070510'; c.lineWidth = 13 * (1 - t * 0.4);
        c.beginPath(); c.moveTo(-58, -28); c.lineTo(-58 + 118 * sweep, -28 + 56 * sweep); c.stroke();
        c.strokeStyle = b.primary; c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(-64, -31); c.lineTo(-64 + 128 * sweep, -31 + 62 * sweep); c.stroke();
      } else if (b.mode === 'crescent') {
        for (let k = 0; k < 2; k++) {
          const r = 34 + k * 12;
          c.fillStyle = k ? b.secondary : b.primary;
          c.beginPath();
          c.arc(-8 + k * 6, 0, r, -1.2 * sweep, 1.2 * sweep);
          c.arc(-16 + k * 6, 0, r * 0.82, 1.2 * sweep, -1.2 * sweep, true);
          c.closePath(); c.fill();
        }
      } else {
        for (let i = -1; i <= 1; i++) {
          const yOff = i * 13;
          c.strokeStyle = b.secondary; c.lineWidth = 7; c.lineCap = 'round';
          c.beginPath(); c.moveTo(-34, yOff - 18); c.quadraticCurveTo(4, yOff, -34 + 68 * sweep, yOff + 18 * sweep); c.stroke();
          c.strokeStyle = b.primary; c.lineWidth = 3;
          c.stroke();
        }
      }
      c.restore();
      break;
    }

    case 'bg-electro-ball': {
      // Accelerating bouncing plasma sphere with spinning electron rings -> giant shock dome!
      const q = clamp(t * 1.55, 0, 1);
      const bx = e.from.x + dx * (q * q);
      const by = e.from.y + dy * (q * q) - 12 - Math.abs(Math.sin(q * Math.PI * 2.5)) * 26 * (1 - q);
      const r = 11 + q * 11;
      c.save();
      c.translate(bx, by);
      c.fillStyle = '#ffbe0b'; c.beginPath(); c.arc(0, 0, r + 4, 0, TAU); c.fill();
      c.fillStyle = '#fffbeb'; c.beginPath(); c.arc(0, 0, r * 0.68, 0, TAU); c.fill();
      c.strokeStyle = '#38bdf8'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(0, 0, r * 1.65, r * 0.55, t * 14, 0, TAU); c.stroke();
      c.strokeStyle = '#fde047';
      c.beginPath(); c.ellipse(0, 0, r * 1.65, r * 0.55, -t * 14 + 1.1, 0, TAU); c.stroke();
      if (q >= 0.92 && !e.miss) {
        const dt = (t - 0.6) / 0.4;
        c.globalAlpha = fade * 0.7;
        c.strokeStyle = '#fef08a'; c.lineWidth = 3.5;
        c.beginPath(); c.arc(0, 0, 22 + Math.max(0, dt) * 48, 0, TAU); c.stroke();
      }
      c.restore();
      break;
    }

    case 'bg-discharge': {
      // 360° electric cage & 8 jagged radial lightning bolts!
      const p = e.contact ? e.to : (e.caster?.pos || e.from);
      const cx = p.x, cy = p.y - 10;
      const rad = 20 + t * 88;
      c.strokeStyle = '#facc15'; c.lineWidth = 3.5 * (1 - t * 0.5);
      c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.stroke();
      for (let b = 0; b < 8; b++) {
        const ba = (b / 8) * TAU + t * 3;
        c.strokeStyle = b % 2 ? '#fef9c3' : '#38bdf8';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(cx + Math.cos(ba) * 12, cy + Math.sin(ba) * 12);
        for (let s = 1; s <= 4; s++) {
          const sr = 12 + (rad - 12) * (s / 4);
          const jit = (s % 2 ? 1 : -1) * 0.14;
          c.lineTo(cx + Math.cos(ba + jit) * sr, cy + Math.sin(ba + jit) * sr);
        }
        c.stroke();
      }
      break;
    }

    case 'bg-flare-blitz': {
      // V-shaped roaring fire-comet shroud around charging fighter + burning ground trail!
      const pos = e.caster?.pos || {x: e.from.x + dx * clamp(t * 2, 0, 1), y: e.from.y + dy * clamp(t * 2, 0, 1)};
      for (let k = 0; k < 6; k++) {
        const q = clamp(t * 1.8 - k * 0.08, 0, 1);
        const tx = e.from.x + dx * q, ty = e.from.y + dy * q + 10;
        c.fillStyle = k % 2 ? '#ff6d00' : '#ffba08';
        c.beginPath(); c.arc(tx, ty, 9 - k, 0, TAU); c.fill();
      }
      c.save();
      c.translate(pos.x, pos.y - 10);
      c.rotate(angle);
      c.fillStyle = '#e85d04';
      c.beginPath(); c.moveTo(28, 0); c.lineTo(-28, -24); c.lineTo(-14, 0); c.lineTo(-28, 24); c.closePath(); c.fill();
      c.fillStyle = '#ffea00';
      c.beginPath(); c.moveTo(22, 0); c.lineTo(-16, -13); c.lineTo(-6, 0); c.lineTo(-16, 13); c.closePath(); c.fill();
      c.restore();
      break;
    }

    case 'bg-fire-blast': {
      // Iconic 5-spoke Daimonji (大) fire-kanji projectile + expansion!
      const q = clamp(t * 1.7, 0, 1);
      const fx = e.from.x + dx * q, fy = e.from.y + dy * q - 10;
      const scale = q < 0.85 ? 0.65 + q * 0.35 : 1 + (t - 0.5) * 1.4;
      c.save();
      c.translate(fx, fy);
      c.scale(scale, scale);
      const limbs = [[0, -28], [-26, -6], [26, -6], [-20, 26], [20, 26]];
      for (const [lw, col] of [[11, '#d00000'], [6.5, '#ff7b00'], [2.5, '#fff3b0']]) {
        c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
        c.beginPath();
        for (const [lx, ly] of limbs) { c.moveTo(0, 0); c.lineTo(lx, ly); }
        c.stroke();
      }
      c.restore();
      break;
    }

    case 'bg-lava-plume': {
      // Sweeping thermal rings + 5 erupting magma geysers around target!
      const cx = e.to.x, cy = e.to.y + 8;
      for (let i = 0; i < 5; i++) {
        const ga = (i / 5) * TAU + 0.4;
        const gx = cx + Math.cos(ga) * 34 * clamp(t * 2, 0, 1);
        const gy = cy + Math.sin(ga) * 18 * clamp(t * 2, 0, 1);
        const gh = 48 * Math.sin(clamp(t * 1.5 - i * 0.06, 0, 1) * Math.PI);
        if (gh <= 2) continue;
        c.fillStyle = '#370617'; c.beginPath(); c.ellipse(gx, gy, 11, 4.5, 0, 0, TAU); c.fill();
        c.fillStyle = '#e85d04'; c.beginPath(); c.moveTo(gx - 8, gy); c.lineTo(gx, gy - gh); c.lineTo(gx + 8, gy); c.closePath(); c.fill();
        c.fillStyle = '#ffdd00'; c.beginPath(); c.moveTo(gx - 4, gy); c.lineTo(gx, gy - gh * 0.68); c.lineTo(gx + 4, gy); c.closePath(); c.fill();
      }
      break;
    }

    case 'bg-aura-sphere': {
      const q = clamp(t * 1.75, 0, 1);
      const ax = e.from.x + dx * q, ay = e.from.y + dy * q - 10;
      for (let k = 1; k <= 3; k++) {
        const rq = Math.max(0, q - k * 0.09);
        c.strokeStyle = e.color; c.lineWidth = 2; c.globalAlpha = fade * (0.65 - k * 0.15);
        c.beginPath(); c.arc(e.from.x + dx * rq, e.from.y + dy * rq - 10, 14 - k * 2, 0, TAU); c.stroke();
      }
      c.globalAlpha = fade;
      c.fillStyle = '#0369a1'; c.beginPath(); c.arc(ax, ay, 16, 0, TAU); c.fill();
      c.fillStyle = e.color; c.beginPath(); c.arc(ax, ay, 12, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ax - 3, ay - 3, 5, 0, TAU); c.fill();
      break;
    }

    case 'bg-sludge-bomb': {
      // Parabolic lobbed sludge glob + bubbling toxic puddle splatter!
      if (t < 0.52) {
        const q = t / 0.52;
        const sx = e.from.x + dx * q, sy = e.from.y + dy * q - 10 - Math.sin(q * Math.PI) * 54;
        c.fillStyle = '#3c096c'; c.beginPath(); c.arc(sx, sy, 14, 0, TAU); c.fill();
        c.fillStyle = '#9d4edd'; c.beginPath(); c.arc(sx - 2, sy - 2, 10, 0, TAU); c.fill();
        c.fillStyle = '#e0aaff'; c.beginPath(); c.arc(sx - 4, sy - 5, 3.5, 0, TAU); c.fill();
      } else {
        const st = (t - 0.52) / 0.48;
        c.fillStyle = '#5a189a';
        c.beginPath(); c.ellipse(e.to.x, e.to.y + 14, 28 + st * 14, 10 + st * 5, 0, 0, TAU); c.fill();
        for (let i = 0; i < 6; i++) {
          const ba = (i / 6) * TAU + st * 2;
          c.fillStyle = '#c77dff';
          c.beginPath();
          c.arc(e.to.x + Math.cos(ba) * (12 + st * 18), e.to.y + 12 + Math.sin(ba) * 6 - st * 14, 4 * (1 - st * 0.5), 0, TAU);
          c.fill();
        }
      }
      break;
    }

    case 'bg-moonblast': {
      // Golden crescent moon above caster + shimmering pink lunar orb & falling starlight!
      const casterPos = e.caster?.pos || e.from;
      const mx = casterPos.x, my = casterPos.y - 54;
      c.fillStyle = '#fde68a';
      c.beginPath(); c.arc(mx, my, 18, 0, TAU); c.fill();
      c.fillStyle = '#090d1c';
      c.beginPath(); c.arc(mx + 7, my - 4, 15, 0, TAU); c.fill();

      const q = clamp(t * 1.65, 0, 1);
      const px = e.from.x + dx * q, py = e.from.y + dy * q - 10;
      c.fillStyle = '#ff4d94'; c.beginPath(); c.arc(px, py, 16, 0, TAU); c.fill();
      c.fillStyle = '#ffd6e7'; c.beginPath(); c.arc(px, py, 10, 0, TAU); c.fill();
      for (let i = 0; i < 7; i++) {
        const sx = e.from.x + dx * ((i / 7) * q) + Math.sin(i * 3 + t * 12) * 12;
        const sy = e.from.y + dy * ((i / 7) * q) - 10 + Math.cos(i * 2 + t * 10) * 10;
        c.fillStyle = i % 2 ? '#fef08a' : '#fbcfe8';
        c.fillRect(sx - 2, sy - 2, 4, 4);
      }
      break;
    }

    case 'bg-energy-ball': {
      const q = clamp(t * 1.75, 0, 1);
      const ex = e.from.x + dx * q, ey = e.from.y + dy * q - 10;
      c.fillStyle = '#2d6a4f'; c.beginPath(); c.arc(ex, ey, 16, 0, TAU); c.fill();
      c.fillStyle = '#74c69d'; c.beginPath(); c.arc(ex, ey, 12, 0, TAU); c.fill();
      c.fillStyle = '#d8f3dc'; c.beginPath(); c.arc(ex - 3, ey - 3, 5, 0, TAU); c.fill();
      for (let i = 0; i < 5; i++) {
        const la = t * 10 + i * (TAU / 5);
        c.fillStyle = '#95d5b2';
        c.fillRect(ex + Math.cos(la) * 19 - 2, ey + Math.sin(la) * 19 - 2, 4, 4);
      }
      break;
    }

    case 'bg-stone-edge': {
      // Ring of 6 sharp monolith stone spires jutting upward to cage the target!
      const cx = e.to.x, cy = e.to.y + 12;
      const surge = Math.sin(Math.min(1, t * 1.45) * Math.PI);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + 0.25;
        const sx = cx + Math.cos(a) * 32, sy = cy + Math.sin(a) * 14;
        const sh = (40 + (i % 2) * 14) * surge;
        if (sh <= 2) continue;
        c.fillStyle = '#2b2118';
        c.beginPath(); c.moveTo(sx - 9, sy); c.lineTo(sx + (i % 2 ? 4 : -4), sy - sh - 3); c.lineTo(sx + 9, sy); c.closePath(); c.fill();
        c.fillStyle = i % 2 ? '#b08968' : '#7f5539';
        c.beginPath(); c.moveTo(sx - 7, sy); c.lineTo(sx + (i % 2 ? 4 : -4), sy - sh); c.lineTo(sx + 7, sy); c.closePath(); c.fill();
        c.fillStyle = '#ede0d4';
        c.beginPath(); c.moveTo(sx - 6, sy); c.lineTo(sx + (i % 2 ? 4 : -4), sy - sh); c.lineTo(sx, sy); c.closePath(); c.fill();
      }
      break;
    }

    case 'bg-air-slash': {
      for (let i = 0; i < 3; i++) {
        const q = clamp(t * 2.1 - i * 0.14, 0, 1);
        if (q <= 0) continue;
        const sx = e.from.x + dx * q, sy = e.from.y + dy * q - 10 + (i - 1) * 10;
        c.save();
        c.translate(sx, sy);
        c.rotate(angle);
        c.strokeStyle = '#ffffff'; c.lineWidth = 4;
        c.beginPath(); c.arc(-10, 0, 22, -0.95, 0.95); c.stroke();
        c.strokeStyle = '#90e0ef'; c.lineWidth = 2;
        c.beginPath(); c.arc(-14, 0, 19, -0.85, 0.85); c.stroke();
        c.restore();
      }
      break;
    }

    case 'bg-steel-strike': {
      if (e.beam) {
        const q = clamp(t * 2.4, 0, 1);
        const tx = e.from.x + dx * q, ty = e.from.y + dy * q - 10;
        for (const [lw, col] of [[14, '#64748b'], [7, '#cbd5e1'], [3, '#ffffff']]) {
          c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
          c.beginPath(); c.moveTo(e.from.x, e.from.y - 10); c.lineTo(tx, ty); c.stroke();
        }
      }
      const cx = e.to.x, cy = e.to.y - 10;
      const r = 16 + t * 34;
      c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + t * 4;
        c.beginPath();
        c.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
        c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        c.stroke();
      }
      break;
    }

    case 'bg-ice-punch': {
      const grow = clamp(t * 3.4, 0, 1);
      const originX = e.to.x - Math.cos(angle) * 26, originY = e.to.y - Math.sin(angle) * 26;
      c.fillStyle = '#d8ffff'; c.beginPath(); c.arc(originX, originY, 18 * (1 - t * 0.5), 0, TAU); c.fill();
      for (const [da, maxLen, w] of [[-0.44, 78, 22], [0.42, 74, 22], [-0.24, 108, 28], [0.22, 104, 28], [0, 136, 34]]) {
        drawCrystalSpike(c, originX, originY, angle + da, maxLen * grow, w * (0.65 + grow * 0.35));
      }
      for (let i = 0; i < 10; i++) {
        const sd = (24 + i * 12) * t, sa = angle + (i - 4.5) * 0.16;
        c.fillStyle = i % 2 ? '#ffffff' : '#8ce8f8';
        c.fillRect(originX + Math.cos(sa) * sd, originY + Math.sin(sa) * sd, 3, 3);
      }
      break;
    }

    case 'bg-brick-break': {
      const wx = e.to.x - Math.cos(angle) * 14, wy = e.to.y - 6;
      if (t < 0.42) {
        const pop = clamp(t / 0.16, 0, 1), w = 44 * pop, h = 38;
        c.fillStyle = '#221412'; c.fillRect(wx - w / 2 - 2, wy - h / 2 - 2, w + 4, h + 4);
        for (let row = 0; row < 4; row++) {
          const ry = wy - h / 2 + row * 9.5;
          for (let col = 0; col < 3; col++) {
            const bx = wx - w / 2 + col * 14 + (row % 2) * 6;
            const bw = Math.max(0, Math.min(12, wx + w / 2 - bx));
            if (bw <= 1) continue;
            c.fillStyle = (row + col) % 2 ? '#cb5a34' : '#b54826'; c.fillRect(bx, ry, bw, 8);
            c.fillStyle = '#e88b62'; c.fillRect(bx, ry, bw, 2);
          }
        }
      } else {
        const bt = (t - 0.42) / 0.58;
        c.strokeStyle = '#fff5d6'; c.lineWidth = 4 * (1 - bt);
        c.beginPath(); c.moveTo(wx - 22, wy - 28); c.lineTo(wx + 22, wy + 28); c.stroke();
        for (let i = 0; i < 10; i++) {
          const ba = (i / 10) * TAU + 0.3;
          const bx = wx + Math.cos(ba) * bt * (28 + (i % 3) * 18), by = wy + Math.sin(ba) * bt * 24 + bt * bt * 38;
          c.save(); c.translate(bx, by); c.rotate(bt * 6 * (i % 2 ? 1 : -1));
          c.fillStyle = '#221412'; c.fillRect(-6, -4, 12, 8);
          c.fillStyle = i % 2 ? '#cb5a34' : '#d97248'; c.fillRect(-5, -3, 10, 6);
          c.restore();
        }
      }
      break;
    }

    case 'bg-blaze-kick': {
      const casterPos = e.caster?.pos || e.from;
      if (t < 0.55) {
        const fh = 58 * Math.sin((t / 0.55) * Math.PI);
        for (const side of [-26, 26]) {
          const px = casterPos.x + side, py = casterPos.y + 8;
          c.fillStyle = '#d9381e'; c.beginPath(); c.moveTo(px - 9, py); c.lineTo(px, py - fh - 8); c.lineTo(px + 9, py); c.closePath(); c.fill();
          c.fillStyle = '#ff9f1c'; c.beginPath(); c.moveTo(px - 5, py); c.lineTo(px, py - fh * 0.8); c.lineTo(px + 5, py); c.closePath(); c.fill();
          c.fillStyle = '#fff3b0'; c.beginPath(); c.moveTo(px - 2.5, py); c.lineTo(px, py - fh * 0.5); c.lineTo(px + 2.5, py); c.closePath(); c.fill();
        }
      }
      if (t > 0.24 && !e.miss) {
        const kt = clamp((t - 0.24) / 0.76, 0, 1), r = 18 + kt * 42;
        c.save(); c.translate(e.to.x, e.to.y - 8);
        c.fillStyle = '#ff6b1a'; c.strokeStyle = '#1d120c'; c.lineWidth = 2.5;
        c.beginPath();
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU + kt * 1.4, rad = i % 2 ? r * 0.52 : r;
          i ? c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#ffe66d'; c.beginPath(); c.arc(0, 0, r * 0.42 * (1 - kt * 0.4), 0, TAU); c.fill();
        c.restore();
      }
      break;
    }

    case 'bg-frenzy-plant': {
      [0.28, 0.56, 0.84, 1.04].forEach((p, idx) => {
        const delay = idx * 0.09;
        if (t < delay) return;
        const rt = clamp((t - delay) / 0.42, 0, 1), surge = Math.sin(Math.min(1, rt * 1.2) * Math.PI * 0.65);
        const rx = e.from.x + dx * p + (idx % 2 ? 14 : -14) * (idx < 3 ? 1 : 0), ry = e.from.y + dy * p + 16;
        const h = (52 + idx * 14) * surge, w = 13 + idx * 2, curve = (idx % 2 ? 1 : -1) * 16;
        c.fillStyle = '#3b2b1e'; c.beginPath(); c.ellipse(rx, ry, w + 6, 6, 0, 0, TAU); c.fill();
        c.fillStyle = '#24170e';
        c.beginPath(); c.moveTo(rx - w, ry); c.quadraticCurveTo(rx + curve, ry - h * 0.55, rx + curve * 0.6, ry - h); c.quadraticCurveTo(rx + w + curve * 0.5, ry - h * 0.45, rx + w, ry); c.closePath(); c.fill();
        c.fillStyle = '#6e4c2e';
        c.beginPath(); c.moveTo(rx - w + 2, ry); c.quadraticCurveTo(rx + curve, ry - h * 0.55, rx + curve * 0.6, ry - h + 3); c.quadraticCurveTo(rx + w - 2 + curve * 0.4, ry - h * 0.45, rx + w - 2, ry); c.closePath(); c.fill();
        c.strokeStyle = '#9c7248'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(rx - 2, ry - 3); c.quadraticCurveTo(rx + curve * 0.7, ry - h * 0.5, rx + curve * 0.55, ry - h + 6); c.stroke();
      });
      break;
    }

    case 'bg-leech-seed': {
      if (!e.drainOnly && t < 0.35) {
        const q = t / 0.35, sx = e.from.x + dx * q, sy = e.from.y + dy * q - Math.sin(q * Math.PI) * 42;
        c.fillStyle = '#233d1b'; c.beginPath(); c.arc(sx, sy, 6, 0, TAU); c.fill();
        c.fillStyle = '#8ce864'; c.beginPath(); c.arc(sx, sy, 4.2, 0, TAU); c.fill();
      } else {
        const qt = e.drainOnly ? t : (t - 0.35) / 0.65;
        c.strokeStyle = e.color || '#38b000'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(e.to.x, e.to.y - 8); c.quadraticCurveTo((e.from.x + e.to.x) / 2, Math.min(e.from.y, e.to.y) - 48, e.from.x, e.from.y - 8); c.stroke();
        c.strokeStyle = '#e8ffda'; c.lineWidth = 2; c.stroke();
        for (let i = 0; i < 4; i++) {
          const p = (qt * 1.6 + i * 0.25) % 1;
          const mx = (1 - p) * (1 - p) * e.to.x + 2 * (1 - p) * p * ((e.from.x + e.to.x) / 2) + p * p * e.from.x;
          const my = (1 - p) * (1 - p) * (e.to.y - 8) + 2 * (1 - p) * p * (Math.min(e.from.y, e.to.y) - 48) + p * p * (e.from.y - 8);
          c.fillStyle = '#ffffff'; c.beginPath(); c.arc(mx, my, 4, 0, TAU); c.fill();
        }
      }
      break;
    }

    case 'bg-shadow-ball': {
      const q = clamp(t * 1.55, 0, 1), ox = e.from.x + dx * q, oy = e.from.y + dy * q - 10;
      for (let k = 3; k >= 1; k--) {
        const tq = Math.max(0, q - k * 0.07);
        c.globalAlpha = fade * (0.42 - k * 0.1); c.fillStyle = '#5a2ca0';
        c.beginPath(); c.arc(e.from.x + dx * tq, e.from.y + dy * tq - 10, 15 - k * 2.5, 0, TAU); c.fill();
      }
      c.globalAlpha = fade;
      c.fillStyle = '#1b0c33'; c.beginPath(); c.arc(ox, oy, 17, 0, TAU); c.fill();
      c.strokeStyle = '#b97aff'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#5c28a8'; c.beginPath(); c.arc(ox, oy, 13, 0, TAU); c.fill();
      c.fillStyle = '#e5c8ff'; c.fillRect(ox - 5, oy - 7, 10, 8); c.fillRect(ox - 3, oy + 1, 6, 3);
      c.fillStyle = '#240f42'; c.fillRect(ox - 4, oy - 4, 3, 3); c.fillRect(ox + 1, oy - 4, 3, 3); c.fillRect(ox - 1, oy - 1, 2, 2);
      c.strokeStyle = '#d4a8ff'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(ox - 7, oy + 4); c.lineTo(ox + 7, oy + 9); c.moveTo(ox + 7, oy + 4); c.lineTo(ox - 7, oy + 9); c.stroke();
      break;
    }

    case 'bg-shadow-punch': {
      const px = e.to.x, py = e.to.y + 14, rise = Math.sin(clamp(t * 1.6, 0, 1) * Math.PI);
      c.fillStyle = '#120b22'; c.beginPath(); c.ellipse(px, py, 30, 10, 0, 0, TAU); c.fill();
      c.strokeStyle = '#8b5cf6'; c.lineWidth = 2; c.stroke();
      const fh = 48 * rise;
      if (fh > 4) {
        c.save(); c.beginPath(); c.rect(px - 36, py - 80, 72, 82); c.clip();
        const fy = py - fh;
        c.fillStyle = '#1a142b'; c.fillRect(px - 16, fy + 8, 32, 52);
        c.fillStyle = '#4c3d6e'; c.fillRect(px - 14, fy + 8, 28, 50);
        c.fillStyle = '#1a142b'; c.fillRect(px - 22, fy - 12, 44, 24);
        c.fillStyle = '#6d5a96'; c.fillRect(px - 20, fy - 10, 40, 20);
        for (let k = 0; k < 4; k++) { c.fillStyle = '#9b87c7'; c.fillRect(px - 18 + k * 9.5, fy - 9, 7, 8); }
        c.restore();
      }
      break;
    }

    case 'bg-night-shade': {
      const from = e.caster?.pos || e.from, to = e.victim?.pos || e.to, reach = clamp(t * 2.2, 0, 1);
      const ex = from.x + (to.x - from.x) * reach, ey = from.y + (to.y - from.y) * reach;
      const grad = c.createLinearGradient(from.x, from.y, ex, ey);
      grad.addColorStop(0, 'rgba(10,8,20,0.92)'); grad.addColorStop(1, 'rgba(28,18,48,0.88)');
      c.strokeStyle = grad; c.lineCap = 'round'; c.lineWidth = 38;
      c.beginPath(); c.moveTo(from.x, from.y); c.lineTo(ex, ey); c.stroke();
      c.fillStyle = '#140e24'; c.strokeStyle = '#6c4ca8'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(ex, ey - 14, 28, 12, 0, 0, TAU); c.fill(); c.stroke();
      break;
    }

    case 'bg-confuse-ray': {
      const cx = e.to.x, cy = e.to.y - 12, rMax = 48 * Math.sin(Math.min(1, t * 1.3) * Math.PI * 0.85);
      c.save(); c.translate(cx, cy);
      for (let arm = 0; arm < 4; arm++) {
        c.strokeStyle = arm % 2 ? '#d972ff' : '#7b2cbf'; c.lineWidth = 4;
        c.beginPath();
        for (let s = 0; s <= 22; s++) {
          const q = s / 22, r = q * rMax, a = arm * (TAU / 4) + q * 5.2 - t * 14;
          s ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        c.stroke();
      }
      c.fillStyle = '#1a0b29'; c.beginPath(); c.ellipse(0, 0, 16, 10, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff5f8'; c.beginPath(); c.ellipse(0, 0, 13, 7.5, 0, 0, TAU); c.fill();
      c.fillStyle = '#e62e4d'; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill();
      c.fillStyle = '#14081c'; c.fillRect(-1.5, -4.5, 3, 9);
      c.fillStyle = '#ffffff'; c.fillRect(-3, -3, 2, 2);
      c.restore();
      break;
    }

    case 'bg-will-o-wisp': {
      for (let i = 0; i < 3; i++) {
        const q = clamp(t * 1.4 - i * 0.1, 0, 1), orbit = (1 - q) * 32, oa = t * 11 + i * (TAU / 3);
        const wx = e.from.x + dx * q + Math.cos(oa) * orbit, wy = e.from.y + dy * q - 10 + Math.sin(oa) * orbit * 0.6;
        c.fillStyle = '#1b6ca8'; c.beginPath(); c.moveTo(wx - 8, wy + 4); c.quadraticCurveTo(wx, wy - 18, wx + 8, wy + 4); c.arc(wx, wy + 4, 8, 0, Math.PI); c.fill();
        c.fillStyle = '#7bf2ff'; c.beginPath(); c.moveTo(wx - 5, wy + 4); c.quadraticCurveTo(wx, wy - 12, wx + 5, wy + 4); c.arc(wx, wy + 4, 5, 0, Math.PI); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(wx, wy + 3, 2.5, 0, TAU); c.fill();
      }
      break;
    }

    case 'bg-psychic': {
      const from = e.caster?.pos || e.from, to = e.victim?.pos || e.to, reach = clamp(t * 2.5, 0, 1);
      const tx = from.x + (to.x - from.x) * reach, ty = from.y - 12 + (to.y - 14 - (from.y - 12)) * reach;
      for (const [lw, col, al] of [[14, '#c91890', 0.35], [7, '#ff6ec7', 0.88], [2.5, '#fff0fa', 1]]) {
        c.globalAlpha = fade * al; c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
        c.beginPath(); c.moveTo(from.x, from.y - 12); c.lineTo(tx, ty); c.stroke();
      }
      c.globalAlpha = fade;
      for (let r = 0; r < 2; r++) {
        c.strokeStyle = r ? '#ffd1f2' : '#ff5cc2'; c.lineWidth = 2.5;
        c.beginPath(); c.ellipse(tx, ty, 24 + r * 9 + Math.sin(t * 18) * 3, 14 + r * 5, t * 5, 0, TAU); c.stroke();
      }
      if (e.victim && t > 0.2 && t < 0.82) e.victim.aerialLift = Math.sin(((t - 0.2) / 0.62) * Math.PI) * 24;
      break;
    }

    case 'bg-calm-mind': {
      const p = e.fighter?.pos || e.from, cx = p.x, cy = p.y - 10, grow = Math.sin(Math.min(1, t * 1.35) * Math.PI);
      c.save(); c.translate(cx, cy);
      for (let i = -5; i <= 5; i++) {
        const a = -Math.PI / 2 + i * 0.24, len = (42 + (5 - Math.abs(i)) * 7) * (0.55 + grow * 0.45);
        c.fillStyle = i % 2 ? '#ffd13b' : '#fff3a8'; c.strokeStyle = '#9e6b14'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(Math.cos(a - 0.08) * 14, Math.sin(a - 0.08) * 14); c.lineTo(Math.cos(a) * len, Math.sin(a) * len); c.lineTo(Math.cos(a + 0.08) * 14, Math.sin(a + 0.08) * 14); c.closePath(); c.fill(); c.stroke();
      }
      c.restore();
      break;
    }

    case 'bg-poison-gas':
    case 'bg-sleep-powder': {
      const poison = e.kind === 'bg-poison-gas';
      for (let i = 0; i < 9; i++) {
        const q = clamp(t * 1.4 - i * 0.05, 0, 1);
        const px = e.from.x + dx * q + Math.sin(i * 2.1 + t * 8) * (8 + q * 18), py = e.from.y + dy * q - 10 + Math.cos(i * 1.7 + t * 7) * (6 + q * 14);
        const rad = (7 + (i % 3) * 4) * (0.5 + q * 0.8);
        c.globalAlpha = fade * 0.68; c.fillStyle = poison ? (i % 2 ? '#9d4edd' : '#6c2aa8') : (i % 2 ? '#7bf1a8' : '#c7f9cc');
        c.beginPath(); c.arc(px, py, rad, 0, TAU); c.fill();
        if (!poison) { c.fillStyle = '#ffffff'; c.fillRect(px - 1, py - 1, 2, 2); }
      }
      break;
    }

    case 'bg-double-team': {
      const p = e.fighter?.pos || e.from;
      for (let i = 0; i < 5; i++) {
        const a = t * 9 + i * (TAU / 5), rx = p.x + Math.cos(a) * 38, ry = p.y + Math.sin(a) * 18;
        c.globalAlpha = fade * 0.55; c.fillStyle = '#182238';
        c.beginPath(); c.ellipse(rx, ry - 12, 13, 18, 0, 0, TAU); c.fill();
        c.strokeStyle = '#6c88c4'; c.lineWidth = 1.5; c.stroke();
      }
      break;
    }

    case 'bg-lock-on': {
      const p = e.victim?.pos || e.to, cx = p.x, cy = p.y - 12, r = 34 - clamp(t * 2, 0, 1) * 14;
      c.save(); c.translate(cx, cy); c.rotate(t * 5);
      c.strokeStyle = '#ff2a44'; c.lineWidth = 3;
      c.beginPath();
      for (let i = 0; i < 3; i++) { const a = i * (TAU / 3) - Math.PI / 2; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      c.closePath(); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.stroke();
      c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fillStyle = '#ff2a44'; c.fill();
      c.restore();
      break;
    }

    case 'bg-tri-attack': {
      const q = clamp(t * 1.8, 0, 1), cols = ['#ff5938', '#6eeeff', '#ffe64d'];
      c.strokeStyle = '#fff5cc'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(e.from.x, e.from.y - 8); c.lineTo(e.from.x + dx * q, e.from.y + dy * q - 8); c.stroke();
      for (let i = 0; i < 3; i++) {
        const a = t * 14 + i * (TAU / 3), ox = e.from.x + dx * q + Math.cos(a) * 14, oy = e.from.y + dy * q - 8 + Math.sin(a) * 14;
        c.fillStyle = cols[i]; c.beginPath(); c.arc(ox, oy, 8, 0, TAU); c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.stroke();
      }
      break;
    }

    case 'bg-seismic-toss':
    case 'bg-focus-punch':
    case 'bg-belly-drum': {
      const p = e.kind === 'bg-seismic-toss' ? e.to : (e.fighter?.pos || e.caster?.pos || e.from);
      for (let i = 0; i < 3; i++) {
        const rt = clamp(t * 1.8 - i * 0.16, 0, 1);
        if (rt <= 0) continue;
        c.globalAlpha = fade * (1 - rt) * 0.85; c.strokeStyle = i % 2 ? '#ffffff' : e.color;
        c.lineWidth = 4 * (1 - rt) + 1.5;
        c.beginPath();
        c.ellipse(p.x, p.y - (e.kind === 'bg-belly-drum' ? 10 : -14), 14 + rt * 52, (e.kind === 'bg-belly-drum' ? 14 : 6) + rt * (e.kind === 'bg-belly-drum' ? 38 : 18), 0, 0, TAU);
        c.stroke();
      }
      break;
    }
  }

  c.restore();
  return true;
}
