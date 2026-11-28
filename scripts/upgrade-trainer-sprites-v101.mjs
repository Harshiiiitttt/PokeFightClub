import fs from 'node:fs';
import {createCanvas, loadImage} from '@napi-rs/canvas';

async function fetchBuf(url) {
  const r = await fetch(url, {signal: AbortSignal.timeout(15000)});
  if (!r.ok) throw Error('Failed ' + url);
  return Buffer.from(await r.arrayBuffer());
}

// Convert RGB <-> HSL so we can gently re-tint clothing/hair of genuine Showdown/FireRed pixel sprites
// while preserving 100% of the artist's pixel shading, luminance contrast, outlines, and skin tones!
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [h * 360, s, l];
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1/6) return p + (q - p) * 6 * t;
    if (t < 1/2) return q;
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1/3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1/3) * 255)
  ];
}

function hueDist(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

async function tintSprite(imgBuffer, rules = []) {
  const img = await loadImage(imgBuffer);
  const c = createCanvas(img.width, img.height), ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  if (rules.length) {
    const id = ctx.getImageData(0, 0, img.width, img.height), d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 10) continue;
      const [h, s, l] = rgbToHsl(d[i], d[i + 1], d[i + 2]);
      if (l < 0.11 || l > 0.94) continue; // keep crisp dark outlines & pure white highlights untouched!
      if (h >= 8 && h <= 42 && s < 0.68) continue; // NEVER tint natural skin or brown hair tones!
      for (const rule of rules) {
        if (s >= (rule.minS ?? 0.18) && hueDist(h, rule.fromHue) <= (rule.tol ?? 35)) {
          const [nr, ng, nb] = hslToRgb(rule.toHue, Math.min(1, s * (rule.satScale ?? 1)), Math.min(0.92, Math.max(0.12, l * (rule.lumScale ?? 1))));
          d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
          break;
        }
      }
    }
    ctx.putImageData(id, 0, 0);
  }
  return c.toBuffer('image/png');
}

// 1. Replace all 8 YouTuber lookalike portraits with genuine Pokémon Showdown 80x80 Gen4/5 pixel trainer sprites!
const LOOKALIKE_PORTRAITS = [
  // Jaiden: Lass Gen5 BW (long brown hair, warm smile) with iconic purple shirt tint!
  {id: 'jaiden', base: 'lass-gen4dp', rules: [{fromHue: 348, tol: 22, minS: 0.35, toHue: 268, satScale: 0.9}, {fromHue: 210, tol: 35, toHue: 268, satScale: 0.85}]},
  // Alpharad: Volkner (spiky swept blonde hair, cool blue eyes, dark jacket — uncannily spot-on!)
  {id: 'alpharad', base: 'volkner', rules: []},
  // PChal: Cheren BW2 (sharp strategist look, dark blazer & tie!)
  {id: 'pchal', base: 'cheren-gen5bw2', rules: [{fromHue: 215, tol: 30, toHue: 158, satScale: 0.75}]},
  // Wolfey: Sycamore (wavy dark hair, facial hair, sharp championship coat & red shirt!)
  {id: 'wolfey', base: 'sycamore', rules: [{fromHue: 215, tol: 35, toHue: 352, satScale: 1.05}]},
  // TheOdd1sOut: Lucas clean genuine Showdown pixel trainer!
  {id: 'theodd1sout', base: 'lucas', rules: []},
  // Ludwig: Palmer (swept blonde hair, confident grin, crimson/white mogul jacket!)
  {id: 'ludwig', base: 'palmer', rules: [{fromHue: 135, tol: 40, toHue: 352, satScale: 1.05}]},
  // SmallAnt: Youngster Gen4 clean genuine Showdown pixel trainer!
  {id: 'smallant', base: 'youngster-gen4dp', rules: []},
  // FlygonHG: Calem in Flygon emerald-green jacket (skin protected)!
  {id: 'flygonhg', base: 'calem', rules: [{fromHue: 215, tol: 32, toHue: 148, satScale: 0.9}]}
];

console.log('Downloading & tailoring genuine Showdown 80x80 pixel lookalike portraits...');
const sources = JSON.parse(fs.readFileSync('dist/assets/sources.json', 'utf8'));
for (const spec of LOOKALIKE_PORTRAITS) {
  const url = `https://play.pokemonshowdown.com/sprites/trainers/${spec.base}.png`;
  const raw = await fetchBuf(url);
  const out = await tintSprite(raw, spec.rules);
  fs.writeFileSync(`dist/assets/trainers/${spec.id}.png`, out);
  if (!sources.some(s => s.file === `trainers/${spec.id}.png`)) {
    sources.push({file: `trainers/${spec.id}.png`, source: url});
  }
}

// 2. Replace ALL 24 custom-drawn overworld NPC sheets with genuine pret/pokefirered 16x32 Game Freak pixel sprites!
// Every FireRed sheet in dist/assets/npc/ has authentic Game Freak pixel anatomy, walk frames, and transparent background!
const NPC_REMAPS = [
  {id: 'jaiden', base: 'lass', rules: [{fromHue: 355, tol: 45, toHue: 268}, {fromHue: 215, tol: 40, toHue: 268}]},
  {id: 'alpharad', base: 'blue', rules: [{fromHue: 25, tol: 25, toHue: 50, lumScale: 1.18}, {fromHue: 255, tol: 45, toHue: 220}]},
  {id: 'pchal', base: 'cooltrainer_m', rules: [{fromHue: 0, tol: 35, toHue: 158}]},
  {id: 'wolfey', base: 'gentleman', rules: [{fromHue: 215, tol: 45, toHue: 352}]},
  {id: 'theodd1sout', base: 'boy', rules: [{fromHue: 0, tol: 40, toHue: 215}]},
  {id: 'ludwig', base: 'rocker', rules: [{fromHue: 280, tol: 50, toHue: 352}]},
  {id: 'smallant', base: 'camper', rules: [{fromHue: 115, tol: 45, toHue: 215}]},
  {id: 'flygonhg', base: 'cooltrainer_m', rules: [{fromHue: 0, tol: 35, toHue: 145}]},
  {id: 'ethan', base: 'red_normal', rules: [{fromHue: 0, tol: 30, toHue: 45}]},
  {id: 'silver', base: 'blue', rules: [{fromHue: 25, tol: 30, toHue: 352}, {fromHue: 255, tol: 45, toHue: 235, lumScale: 0.75}]},
  {id: 'brendan-gen3', base: 'red_normal', rules: []},
  {id: 'may-gen3', base: 'cooltrainer_f', rules: []},
  {id: 'dawn', base: 'lass', rules: [{fromHue: 0, tol: 40, toHue: 335}]},
  {id: 'n', base: 'cooltrainer_m', rules: [{fromHue: 0, tol: 40, toHue: 135}]},
  {id: 'hilbert', base: 'red_normal', rules: [{fromHue: 0, tol: 35, toHue: 215}]},
  {id: 'hilda', base: 'cooltrainer_f', rules: [{fromHue: 0, tol: 35, toHue: 330}]},
  {id: 'giovanni-gen3', base: 'gentleman', rules: []},
  {id: 'wallace-gen3', base: 'lance', rules: [{fromHue: 0, tol: 40, toHue: 175}]},
  {id: 'guzma', base: 'rocker', rules: [{fromHue: 280, tol: 55, toHue: 220, satScale: 0.25}]},
  {id: 'marnie', base: 'beauty', rules: [{fromHue: 205, tol: 45, toHue: 332}]},
  {id: 'nemona-s', base: 'cooltrainer_f', rules: [{fromHue: 0, tol: 40, toHue: 18}]},
  {id: 'raihan', base: 'black_belt', rules: [{fromHue: 0, tol: 45, toHue: 24}]},
  {id: 'lusamine', base: 'lorelei', rules: [{fromHue: 350, tol: 45, toHue: 52}]},
  {id: 'ghetsis', base: 'lance', rules: [{fromHue: 0, tol: 45, toHue: 145}]}
];

console.log('Building genuine FireRed 16x32 overworld trainer sheets...');
for (const spec of NPC_REMAPS) {
  const baseBuf = fs.readFileSync(`dist/assets/npc/${spec.base}.png`);
  const out = await tintSprite(baseBuf, spec.rules);
  fs.writeFileSync(`dist/assets/npc/${spec.id}.png`, out);
}

fs.writeFileSync('dist/assets/sources.json', JSON.stringify(sources, null, 2));

// Build a quick visual contact sheet in scratch to inspect with read_file!
const preview = createCanvas(640, 120), pctx = preview.getContext('2d');
pctx.fillStyle = '#141b2d'; pctx.fillRect(0, 0, 640, 120);
pctx.imageSmoothingEnabled = false;
for (let i = 0; i < LOOKALIKE_PORTRAITS.length; i++) {
  const id = LOOKALIKE_PORTRAITS[i].id;
  const img = await loadImage(fs.readFileSync(`dist/assets/trainers/${id}.png`));
  pctx.drawImage(img, i * 80, 8, 80, 80);
  pctx.fillStyle = '#fff'; pctx.font = 'bold 10px sans-serif'; pctx.textAlign = 'center';
  pctx.fillText(id.toUpperCase(), i * 80 + 40, 106);
}
fs.writeFileSync('C:/Users/ASUS/.gemini/antigravity/brain/443498f5-b3f8-4d89-a091-c9ccc1cbd128/scratch/lookalike-check.png', preview.toBuffer('image/png'));
console.log('ALL REAL/LOOKALIKE PIXEL TRAINER SPRITES & OVERWORLD SHEETS BUILT!');
