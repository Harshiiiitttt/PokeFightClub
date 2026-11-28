import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {drawBattlegroundsSurface, drawBattlegroundsLiveLEDs} from '../dist/battlegrounds-arena.js';

const SR = 44100;
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);

function writeNormalizedWav(file, durationSec, sampleFn, targetPeak = 0.82) {
  const count = Math.floor(SR * durationSec);
  const floats = new Float32Array(count);
  let max = 0;
  for (let i = 0; i < count; i++) {
    const t = i / SR;
    // Soft fade-in (4ms) and fade-out (35ms) to eliminate any clicks/pops
    const envEdge = Math.min(1, t / 0.004) * Math.min(1, (durationSec - t) / 0.035);
    const v = sampleFn(t) * envEdge;
    floats[i] = v;
    const av = Math.abs(v);
    if (av > max) max = av;
  }
  const scale = max > 1e-6 ? targetPeak / max : 1;
  const dataBytes = count * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < count; i++) {
    const s = Math.max(-1, Math.min(1, floats[i] * scale));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(file, buf);
}

// Smooth warm triangle + fundamental sine voice (no harsh square wave aliasing!)
function warmVoice(freq, t, attack, decay) {
  if (t < 0) return 0;
  const env = Math.min(1, t / Math.max(0.004, attack)) * Math.exp(-t / Math.max(0.03, decay));
  const ph = (freq * t) % 1;
  const tri = 4 * Math.abs(ph - 0.5) - 1;
  const sin = Math.sin(2 * Math.PI * freq * t);
  const oct = Math.sin(4 * Math.PI * freq * t) * 0.18;
  return (sin * 0.62 + tri * 0.30 + oct) * env;
}

// 1. bracket-fanfare.wav — Warm orchestral-synth championship chord progression (C5 -> E5 -> G5 -> C6 + warm Cmaj9 pad)
writeNormalizedWav('dist/assets/sfx/bracket-fanfare.wav', 1.85, t => {
  let out = 0;
  const arp = [[60, 0.00, 0.32], [64, 0.11, 0.34], [67, 0.22, 0.38], [72, 0.34, 0.95], [76, 0.46, 1.05]];
  for (const [n, st, dec] of arp) out += warmVoice(NOTE(n), t - st, 0.012, dec) * 0.42;
  if (t >= 0.34) {
    for (const n of [48, 55, 60, 64, 67, 74]) {
      out += warmVoice(NOTE(n), t - 0.34, 0.045, 1.15) * 0.22;
    }
  }
  return out;
});

// 2. victory-8bit.wav — Clean, warm crystal bell victory cadence (no harsh square waves)
writeNormalizedWav('dist/assets/sfx/victory-8bit.wav', 1.65, t => {
  let out = 0;
  const notes = [[67, 0.00, 0.16], [72, 0.13, 0.16], [76, 0.26, 0.18], [79, 0.40, 0.32], [76, 0.66, 0.16], [84, 0.80, 0.78]];
  for (const [n, st, dec] of notes) out += warmVoice(NOTE(n), t - st, 0.01, dec) * 0.45;
  if (t >= 0.80) {
    for (const n of [60, 64, 67, 72]) out += warmVoice(NOTE(n), t - 0.80, 0.03, 0.75) * 0.24;
  }
  return out;
});

// 3. pokeball-laser.wav — Soft silky recall shimmer sweep
writeNormalizedWav('dist/assets/sfx/pokeball-laser.wav', 0.48, t => {
  const f = 520 + 980 * Math.pow(t / 0.48, 0.75);
  const env = Math.min(1, t / 0.025) * Math.exp(-t / 0.22);
  return (Math.sin(2 * Math.PI * f * t) * 0.7 + Math.sin(2 * Math.PI * f * 1.5 * t) * 0.3) * env;
});

// 4. skit-bgm.wav — Gentle warm pluck motif (kept valid for asset tests)
writeNormalizedWav('dist/assets/sfx/skit-bgm.wav', 1.2, t => {
  let out = 0;
  for (const [n, st] of [[60, 0], [64, 0.25], [67, 0.5], [72, 0.75]]) {
    out += warmVoice(NOTE(n), t - st, 0.01, 0.22) * 0.5;
  }
  return out;
});

// 5. Regenerate Battlegrounds LED Stadium static texture & arena picker preview with sleek command decks + live LED glow!
const full = createCanvas(540, 960);
const fctx = full.getContext('2d');
const previewView = {
  arena: 'battlegrounds',
  cinematic: true,
  clock: 1.35,
  presentationTime: 1.35,
  fighters: []
};
drawBattlegroundsSurface(fctx, previewView);
drawBattlegroundsLiveLEDs(fctx, previewView);
fs.writeFileSync('dist/assets/arenas/battlegrounds.png', full.toBuffer('image/png'));

const thumb = createCanvas(162, 288);
const tctx = thumb.getContext('2d');
tctx.drawImage(full, 0, 0, 162, 288);
fs.writeFileSync('dist/assets/arenas/previews/battlegrounds.png', thumb.toBuffer('image/png'));

console.log('Polished post-KO WAVs and regenerated battlegrounds.png + preview!');
