import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {spriteCandidates} from '../dist/classic-sprites.js';
import {quantizeToGbaCanvas} from '../dist/pmd-animation.js';

globalThis.document = {
  createElement(tag) {
    if (tag === 'canvas') {
      const c = createCanvas(64, 64);
      return c;
    }
    return {};
  }
};

const data = JSON.parse(fs.readFileSync('dist/pokemon.json', 'utf8'));
const manifest = JSON.parse(fs.readFileSync('dist/assets/pmd/manifest.json', 'utf8'));
const sources = JSON.parse(fs.readFileSync('dist/assets/sources.json', 'utf8'));

function addSource(file, source) {
  if (!sources.some(s => s.file === file)) sources.push({file, source});
}

async function get(url) {
  const candidates = [...new Set([
    url,
    url.replace('https://raw.githubusercontent.com/PMDCollab/SpriteCollab/master/', 'https://cdn.jsdelivr.net/gh/PMDCollab/SpriteCollab@master/')
  ])];
  for (const u of candidates) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const r = await fetch(u, {signal: AbortSignal.timeout(18000)});
        if (r.ok) return Buffer.from(await r.arrayBuffer());
      } catch {}
    }
  }
  throw Error('Download failed: ' + url);
}

async function saveRaw(url, relFile) {
  const p = 'dist/assets/' + relFile;
  if (fs.existsSync(p) && fs.statSync(p).size > 50) return fs.readFileSync(p);
  const b = await get(url);
  fs.mkdirSync(p.slice(0, p.lastIndexOf('/')), {recursive: true});
  fs.writeFileSync(p, b);
  addSource(relFile, url);
  return b;
}

function persist() {
  fs.writeFileSync('dist/pokemon.json', JSON.stringify(data));
  fs.writeFileSync('dist/assets/pmd/manifest.json', JSON.stringify(manifest));
  fs.writeFileSync('dist/assets/sources.json', JSON.stringify(sources, null, 2));
}

// 1. Needed Pokémon IDs (Jaiden, Alpharad, Furret, Eevee, all 24 new trainers)
const NEEDED_IDS = [...new Set([
  257,277,68,356,365,310, 3,82,95,110,97,62, 162,133,
  260,130,373,727,186,230,145,376,25,6,143,131,94,448,282,
  395,398,407,445,462,194,248,212,196,149,330,472,530,232,
  157,181,214,160,461,169,112,254,306,350,286,468,473,471,
  644,571,567,609,643,553,612,628,499,542,635,
  34,31,51,53,150,272,73,127,637,454,887,324,706,36,804,625,646,745
])];

async function ensurePokemon(id) {
  if (!data[id]) {
    const p = JSON.parse((await get('https://pokeapi.co/api/v2/pokemon/' + id)).toString());
    data[id] = {
      id,
      name: p.name,
      height: p.height,
      types: p.types.map(t => t.type.name),
      stats: p.stats.map(s => s.base_stat),
      moves: p.moves.map(m => m.move.name)
    };
  }
  fs.mkdirSync('dist/assets/classic/source', {recursive: true});
  for (const face of ['front', 'back']) {
    const outPath = `dist/assets/classic/${face}/${id}.png`;
    let needsBuild = !fs.existsSync(outPath);
    if (!needsBuild) {
      try {
        const checkImg = await loadImage(fs.readFileSync(outPath));
        if (checkImg.width !== 64 || checkImg.height !== 64) needsBuild = true;
      } catch { needsBuild = true; }
    }
    if (needsBuild) {
      let rawBuf = null, usedUrl = null;
      for (const url of spriteCandidates(id, face === 'back', data[id].name, false)) {
        try { rawBuf = await get(url); usedUrl = url; break; } catch {}
      }
      if (!rawBuf) throw Error('Missing classic sprite ' + face + ' ' + id);
      fs.writeFileSync(`dist/assets/classic/source/${face}-${id}.png`, rawBuf);
      const srcImg = await loadImage(rawBuf);
      const q = quantizeToGbaCanvas(srcImg, false, false);
      if (!q) throw Error('Quantize failed for ' + id);
      fs.mkdirSync(`dist/assets/classic/${face}`, {recursive: true});
      fs.writeFileSync(outPath, q.canvas.toBuffer('image/png'));
      addSource(`classic/${face}/${id}.png`, usedUrl);
    }
  }
  await saveRaw(`https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${id}.ogg`, `audio/${id}.ogg`);
  if (!fs.existsSync(`dist/assets/audio/${id}.mp3`) || fs.statSync(`dist/assets/audio/${id}.mp3`).size < 1000) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `dist/assets/audio/${id}.ogg`, '-b:a', '96k', `dist/assets/audio/${id}.mp3`], {windowsHide: true});
  }
  if (!manifest[id]) {
    const dir = String(id).padStart(4, '0');
    const base = `https://raw.githubusercontent.com/PMDCollab/SpriteCollab/master/sprite/${dir}/`;
    const xml = (await saveRaw(base + 'AnimData.xml', `pmd/${id}/AnimData.xml`)).toString();
    const all = {};
    for (const match of xml.matchAll(/<Anim>([\s\S]*?)<\/Anim>/g)) {
      const t = match[1];
      const tag = n => t.match(new RegExp(`<${n}>([^<]+)</${n}>`))?.[1];
      const name = tag('Name');
      all[name] = {
        name,
        copy: tag('CopyOf'),
        width: +tag('FrameWidth'),
        height: +tag('FrameHeight'),
        hit: +tag('HitFrame'),
        durations: [...t.matchAll(/<Duration>(\d+)<\/Duration>/g)].map(m => +m[1])
      };
    }
    const anims = {};
    for (const state of ['Idle', 'Walk', 'Attack', 'Shoot', 'Hurt', 'Sleep', 'Charge', 'SpAttack']) {
      let a = all[state] || all[state === 'Shoot' ? 'SpAttack' : state === 'Charge' ? 'SpAttack' : state === 'SpAttack' ? 'Shoot' : state];
      const seen = new Set();
      while (a?.copy && !seen.has(a.name)) { seen.add(a.name); a = all[a.copy]; }
      if (!a?.width || !a?.durations.length) continue;
      const path = `pmd/${id}/${a.name}-Anim.png`;
      await saveRaw(base + a.name + '-Anim.png', path);
      anims[state] = {...a, path};
    }
    if (!anims.Idle || !anims.Walk) throw Error('Missing Idle/Walk for ' + id);
    const portrait = `pmd/${id}/portrait.png`;
    await saveRaw(`https://raw.githubusercontent.com/PMDCollab/SpriteCollab/master/portrait/${dir}/Normal.png`, portrait);
    try { await saveRaw(base + 'credits.txt', `pmd/${id}/credits.txt`); } catch {}
    manifest[id] = {anims, portrait};
  }
}

// 2. Download Showdown pixel trainer portraits
const SHOWDOWN_TRAINERS = [
  'ethan','silver','brendan-gen3','may-gen3','dawn','n','hilbert','hilda',
  'giovanni-gen3','wallace-gen3','guzma','marnie','nemona-s','raihan','lusamine','ghetsis'
];

// 3. Download FireRed overworld crowd NPCs
const FIRERED_NPCS = [
  'old_man_1','woman_1','woman_2','beauty','black_belt','hiker','scientist',
  'rocker','sailor','picnicker','camper','lance','lorelei','bruno','agatha'
];

// 4. Author crisp 80x80 pixel-art portraits for the 8 YouTuber Tournament contenders
function drawPixelPortrait(spec) {
  // Draw at 40x40 logical pixel grid and scale 2x nearest-neighbor -> crisp 80x80 Gen4/5 pixel art!
  const g = createCanvas(40, 40), c = g.getContext('2d');
  c.imageSmoothingEnabled = false;
  const px = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const outlineRect = (x, y, w, h, fill, out = '#14141e') => {
    px(x - 1, y, w + 2, h, out); px(x, y - 1, w, h + 2, out); px(x, y, w, h, fill);
  };

  if (spec.id === 'theodd1sout') {
    // Iconic round white marshmallow character with fluffy head tuft & blue shirt
    outlineRect(11, 27, 18, 13, '#3b74d4'); // blue tee
    px(14, 27, 12, 2, '#2954a3');
    // Round white head
    outlineRect(10, 9, 20, 18, '#fcfcff');
    px(9, 12, 22, 12, '#14141e'); px(10, 12, 20, 12, '#fcfcff');
    // Fluffy tuft on top
    outlineRect(15, 5, 9, 5, '#fcfcff');
    px(13, 7, 4, 3, '#fcfcff'); px(13, 6, 4, 1, '#14141e');
    // Shading
    px(10, 23, 20, 3, '#dfe6f2');
    // Eyes & big cheerful smile
    px(14, 15, 3, 3, '#14141e'); px(23, 15, 3, 3, '#14141e');
    px(15, 15, 1, 1, '#ffffff'); px(24, 15, 1, 1, '#ffffff');
    px(15, 20, 10, 2, '#14141e'); px(16, 21, 8, 2, '#d9485b');
  } else {
    // Shoulders / torso
    outlineRect(9, 28, 22, 12, spec.shirt);
    px(9, 28, 4, 12, spec.shirtShadow || spec.shirt);
    px(27, 28, 4, 12, spec.shirtShadow || spec.shirt);
    if (spec.stripes) {
      for (let y = 30; y < 40; y += 3) px(10, y, 20, 1, spec.stripes);
    }
    if (spec.collar) {
      px(15, 27, 10, 3, spec.collar);
    }
    // Neck & Head
    outlineRect(17, 24, 6, 5, spec.skinShadow);
    outlineRect(12, 9, 16, 16, spec.skin);
    px(12, 22, 16, 3, spec.skinShadow);

    // Back/side hair
    if (spec.longHair) {
      outlineRect(9, 10, 4, 19, spec.hair);
      outlineRect(27, 10, 4, 19, spec.hair);
      px(10, 12, 2, 15, spec.hairDark);
      px(28, 12, 2, 15, spec.hairDark);
    }

    // Beard / facial hair
    if (spec.beard) {
      px(12, 20, 16, 5, spec.beard);
      px(14, 24, 12, 2, spec.beard);
      px(16, 21, 8, 2, spec.skin); // mouth opening area
    }

    // Eyes
    px(14, 16, 3, 3, '#ffffff'); px(23, 16, 3, 3, '#ffffff');
    px(15, 16, 2, 3, spec.eyes || '#22304a'); px(23, 16, 2, 3, spec.eyes || '#22304a');
    px(15, 16, 1, 1, '#ffffff'); px(23, 16, 1, 1, '#ffffff');
    // Eyebrows
    px(14, 14, 4, 1, spec.hairDark); px(22, 14, 4, 1, spec.hairDark);

    // Glasses
    if (spec.glasses) {
      c.strokeStyle = '#181c26';
      px(13, 15, 5, 5, '#181c26'); px(14, 16, 3, 3, '#a8d8f0'); px(15, 16, 2, 3, spec.eyes || '#1d2b44');
      px(22, 15, 5, 5, '#181c26'); px(23, 16, 3, 3, '#a8d8f0'); px(23, 16, 2, 3, spec.eyes || '#1d2b44');
      px(18, 17, 4, 1, '#181c26');
    }

    // Mouth / smile
    if (spec.smirk) {
      px(17, 21, 6, 1, '#14141e'); px(22, 20, 2, 1, '#14141e');
      px(18, 21, 4, 1, '#ffffff');
    } else {
      px(16, 21, 8, 2, '#14141e'); px(17, 21, 6, 1, '#ffffff');
    }

    // Top hair / bangs / cap
    outlineRect(11, 6, 18, 6, spec.hair);
    px(12, 7, 16, 2, spec.hairLight || spec.hair);
    if (spec.spikyBlonde) {
      // Alpharad swept spiky blonde bangs
      outlineRect(9, 7, 6, 6, spec.hair);
      px(12, 11, 5, 3, spec.hair); px(18, 11, 5, 2, spec.hair); px(25, 10, 5, 4, spec.hair);
      px(15, 4, 5, 3, spec.hair); px(21, 5, 6, 3, spec.hair);
      px(14, 4, 12, 1, '#14141e');
    } else if (spec.jaidenTuft) {
      // Jaiden iconic two hair tufts + bangs
      outlineRect(17, 3, 3, 4, spec.hair);
      outlineRect(21, 4, 3, 3, spec.hair);
      px(12, 11, 4, 3, spec.hair); px(17, 11, 5, 2, spec.hair); px(24, 11, 4, 3, spec.hair);
    } else if (spec.cap) {
      outlineRect(10, 5, 20, 6, spec.cap);
      outlineRect(11, 10, 21, 2, spec.capBrim || spec.cap);
      if (spec.capBadge) px(18, 7, 4, 2, spec.capBadge);
    } else {
      px(12, 11, 6, 2, spec.hair); px(21, 11, 7, 2, spec.hair);
    }
  }

  const out = createCanvas(80, 80), oc = out.getContext('2d');
  oc.imageSmoothingEnabled = false;
  oc.drawImage(g, 0, 0, 80, 80);
  return out.toBuffer('image/png');
}

// 5. Author crisp 96x32 (6 frames of 16x32) overworld NPC sprite sheet for custom/Showdown trainers
function drawOverworldSheet(spec) {
  // Frames: 0=front, 1=back, 2=side, 3=front-command, 4=side-step, 5=back-command
  const canvas = createCanvas(96, 32), c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  const px = (fx, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(fx * 16 + x, y, w, h); };
  for (let f = 0; f < 6; f++) {
    const isBack = f === 1 || f === 5;
    const isSide = f === 2 || f === 4;
    const armUp = f === 3 || f === 5;
    // Outline head & body
    px(f, 3, 3, 10, 11, '#14141e');
    px(f, 4, 4, 8, 9, spec.hair);
    if (spec.cap) { px(f, 3, 3, 10, 4, '#14141e'); px(f, 4, 4, 8, 3, spec.cap); }
    if (!isBack) {
      px(f, isSide ? 6 : 4, 7, isSide ? 6 : 8, 6, spec.skin);
      if (isSide) {
        px(f, 10, 9, 1, 2, '#14141e');
      } else {
        px(f, 5, 9, 1, 2, '#14141e'); px(f, 10, 9, 1, 2, '#14141e');
      }
      if (spec.longHair) { px(f, 3, 7, 2, 8, spec.hair); px(f, 11, 7, 2, 8, spec.hair); }
    } else {
      px(f, 4, 5, 8, 8, spec.hair);
      if (spec.longHair) px(f, 3, 7, 10, 9, spec.hair);
    }
    // Torso
    px(f, 3, 14, 10, 9, '#14141e');
    px(f, 4, 15, 8, 7, spec.shirt);
    if (spec.collar) px(f, 6, 15, 4, 2, spec.collar);
    // Arms
    if (armUp) {
      px(f, 1, 10, 3, 7, '#14141e'); px(f, 2, 11, 2, 5, spec.shirt); px(f, 2, 10, 2, 2, spec.skin);
      px(f, 12, 15, 3, 6, '#14141e'); px(f, 12, 16, 2, 4, spec.skin);
    } else {
      px(f, 2, 15, 2, 6, spec.skin); px(f, 12, 15, 2, 6, spec.skin);
    }
    // Legs & shoes
    px(f, 4, 23, 8, 7, '#14141e');
    px(f, 5, 23, 3, 5, spec.pants || '#283246');
    px(f, 8, 23, 3, 5, spec.pants || '#283246');
    px(f, 4, 28, 4, 2, '#e8ecf2'); px(f, 8, 28, 4, 2, '#e8ecf2');
  }
  return canvas.toBuffer('image/png');
}

const YOUTUBER_SPECS = [
  {id:'jaiden', skin:'#f7e6de', skinShadow:'#dfc7be', hair:'#4b302b', hairDark:'#2f1c19', hairLight:'#68453e', shirt:'#8e6cc8', shirtShadow:'#6c4ca6', eyes:'#2b1e26', longHair:true, jaidenTuft:true, pants:'#2a2638'},
  {id:'alpharad', skin:'#f4cfb4', skinShadow:'#d9af90', hair:'#f2dc84', hairDark:'#b89943', hairLight:'#fff0ad', shirt:'#262936', shirtShadow:'#181a24', stripes:'#dce3ee', collar:'#f2f5fa', beard:'#b89452', eyes:'#3c78c8', spikyBlonde:true, smirk:true, pants:'#222838'},
  {id:'pchal', skin:'#f2d2bc', skinShadow:'#d6b098', hair:'#4e3829', hairDark:'#302117', shirt:'#232b38', shirtShadow:'#161b24', collar:'#52b788', glasses:true, smirk:true, pants:'#1d2430'},
  {id:'wolfey', skin:'#f0ccb2', skinShadow:'#d4ab8e', hair:'#231f28', hairDark:'#121016', shirt:'#2c3548', shirtShadow:'#1c2230', collar:'#e63946', beard:'#231f28', glasses:true, longHair:true, pants:'#1e2432'},
  {id:'theodd1sout', skin:'#fcfcff', skinShadow:'#dfe6f2', hair:'#fcfcff', hairDark:'#b8c4d8', shirt:'#3b74d4', shirtShadow:'#2954a3', pants:'#26334d'},
  {id:'ludwig', skin:'#f5d4bc', skinShadow:'#d8b196', hair:'#d9b262', hairDark:'#9c7934', hairLight:'#f0cf85', shirt:'#c83e4d', shirtShadow:'#992936', collar:'#f4f1ea', smirk:true, pants:'#252d3d'},
  {id:'smallant', skin:'#f3d5bf', skinShadow:'#d6b39b', hair:'#5c402c', hairDark:'#3b2719', shirt:'#3668b8', shirtShadow:'#244987', cap:'#d64045', capBrim:'#283040', capBadge:'#ffd166', pants:'#273042'},
  {id:'flygonhg', skin:'#eecab0', skinShadow:'#cfa68a', hair:'#33261e', hairDark:'#1f1611', shirt:'#2d6a4f', shirtShadow:'#1b4332', collar:'#95d5b2', beard:'#33261e', glasses:true, cap:'#2b59c3', capBrim:'#1d3e8a', capBadge:'#74c69d', pants:'#222a36'}
];

const SHOWDOWN_NPC_PALETTES = {
  'ethan': {skin:'#f5d0b5', hair:'#222836', shirt:'#d93b3b', cap:'#f0b429', pants:'#2b3344'},
  'silver': {skin:'#f5d6c6', hair:'#a82838', shirt:'#222636', collar:'#d93b3b', longHair:true, pants:'#1e2230'},
  'brendan-gen3': {skin:'#f2ccb0', hair:'#e8eef5', shirt:'#d63a3a', cap:'#222834', pants:'#222834'},
  'may-gen3': {skin:'#f6d5be', hair:'#6e4730', shirt:'#e04848', cap:'#e04848', pants:'#263044'},
  'dawn': {skin:'#f7dac6', hair:'#2d4878', shirt:'#2b3042', cap:'#f4f6fa', longHair:true, pants:'#e06d94'},
  'n': {skin:'#f6dfd0', hair:'#68b878', shirt:'#f2f4f8', collar:'#2b303c', cap:'#2b303c', longHair:true, pants:'#5c6474'},
  'hilbert': {skin:'#f4d2ba', hair:'#483428', shirt:'#2d5eb8', cap:'#d9383a', pants:'#232834'},
  'hilda': {skin:'#f6d6c0', hair:'#523829', shirt:'#f2f4f8', cap:'#e05288', longHair:true, pants:'#384256'},
  'giovanni-gen3': {skin:'#ecc4a8', hair:'#28242c', shirt:'#2b2b36', collar:'#d9383a', pants:'#1e1e26'},
  'wallace-gen3': {skin:'#f4d8c6', hair:'#48b8b0', shirt:'#f2f6fa', collar:'#3b78c8', cap:'#f2f6fa', pants:'#4890b8'},
  'guzma': {skin:'#f0ccb4', hair:'#eef2f7', shirt:'#242630', collar:'#d4af37', pants:'#1e2028'},
  'marnie': {skin:'#f8e0d4', hair:'#26242e', shirt:'#d85284', collar:'#26242e', longHair:true, pants:'#26242e'},
  'nemona-s': {skin:'#ecc0a2', hair:'#242c28', shirt:'#f2f4f8', collar:'#e05a2b', longHair:true, pants:'#e05a2b'},
  'raihan': {skin:'#d49e7a', hair:'#262834', shirt:'#e87a2e', cap:'#3a5ac8', pants:'#262834'},
  'lusamine': {skin:'#faf0e8', hair:'#f5e698', shirt:'#f8fafc', collar:'#262836', longHair:true, pants:'#f8fafc'},
  'ghetsis': {skin:'#e2dfd8', hair:'#78b888', shirt:'#383058', collar:'#d4af37', longHair:true, pants:'#242038'}
};

// 6. Synthesize 16-bit 44.1kHz PCM WAV cues (8-bit victory fanfare, skit BGM, impact boom, move SFX)
function writeWav(relPath, seconds, renderSample) {
  const sr = 44100, n = Math.floor(sr * seconds);
  const samples = new Float32Array(n);
  for (let i = 0; i < n; i++) samples[i] = renderSample(i / sr, i);
  let peak = 0.001;
  for (let i = 0; i < n; i++) if (Math.abs(samples[i]) > peak) peak = Math.abs(samples[i]);
  const norm = 0.82 / peak;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, samples[i] * norm));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  const full = 'dist/assets/' + relPath;
  fs.mkdirSync(full.slice(0, full.lastIndexOf('/')), {recursive: true});
  fs.writeFileSync(full, buf);
}

const midiFreq = m => 440 * Math.pow(2, (m - 69) / 12);
const sq = (phase, duty = 0.5) => ((phase % 1 + 1) % 1) < duty ? 1 : -1;
const tri = phase => { const p = (phase % 1 + 1) % 1; return p < 0.5 ? p * 4 - 1 : 3 - p * 4; };
const hashNoise = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };

function buildWavPack() {
  // 8-bit Chiptune Victory Fanfare (retro GB/NES triumph triplet fanfare + upbeat chiptune loop)
  const leadNotes = [
    [72,0,.11],[72,.12,.11],[72,.24,.11],[72,.36,.34],
    [68,.72,.34],[70,1.08,.34],[72,1.44,.22],[70,1.70,.12],[72,1.84,.85],
    [76,2.75,.18],[79,2.95,.18],[84,3.15,.65]
  ];
  const bassNotes = [
    [48,0,.35],[48,.36,.34],[44,.72,.34],[46,1.08,.34],[48,1.44,.40],[48,1.84,.85],[52,2.75,.38],[48,3.15,.65]
  ];
  writeWav('sfx/victory-8bit.wav', 3.9, (t, i) => {
    let s = 0;
    for (const [m, st, dur] of leadNotes) {
      if (t >= st && t < st + dur) {
        const dt = t - st, env = Math.min(1, dt / 0.008) * Math.exp(-dt * 1.6);
        const vib = dt > 0.14 ? Math.sin(dt * 34) * 0.006 : 0;
        s += sq(t * midiFreq(m) * (1 + vib), 0.25) * 0.42 * env;
        s += sq(t * midiFreq(m - 12), 0.5) * 0.18 * env;
      }
    }
    for (const [m, st, dur] of bassNotes) {
      if (t >= st && t < st + dur) {
        const dt = t - st, env = Math.min(1, dt / 0.006) * Math.exp(-dt * 2.1);
        s += tri(t * midiFreq(m)) * 0.45 * env;
      }
    }
    // Crisp 8-bit snare ticks
    for (const hit of [0, 0.36, 0.72, 1.08, 1.44, 1.84, 2.75, 3.15]) {
      if (t >= hit && t < hit + 0.07) s += hashNoise(i >> 2) * Math.exp(-(t - hit) * 45) * 0.22;
    }
    return s;
  });

  // Quirky Comedic RPG Skit Loop (pizzicato/chiptune bounce for one-shot KO speech-bubble banter)
  const skitMelody = [
    [60,0,.18],[64,.25,.18],[67,.50,.18],[69,.75,.18],
    [67,1.0,.18],[64,1.25,.18],[62,1.5,.25],[59,1.75,.18],
    [60,2.0,.18],[64,2.25,.18],[67,2.5,.18],[72,2.75,.28],
    [71,3.1,.16],[69,3.3,.16],[67,3.5,.35]
  ];
  writeWav('sfx/skit-bgm.wav', 4.0, (t) => {
    let s = 0;
    for (const [m, st, dur] of skitMelody) {
      if (t >= st && t < st + dur) {
        const dt = t - st, env = Math.min(1, dt / 0.006) * Math.exp(-dt * 6.5);
        s += sq(t * midiFreq(m), 0.125) * 0.32 * env + tri(t * midiFreq(m - 12)) * 0.28 * env;
      }
    }
    const beat = Math.floor(t * 4), bt = (t * 4) % 1;
    const bassM = beat % 2 === 0 ? 48 : 55;
    s += tri(t * midiFreq(bassM)) * Math.exp(-bt * 5) * 0.35;
    return s;
  });

  // Heroic Tournament Bracket Fanfare
  const brkNotes = [[60,0,.15],[67,.15,.15],[72,.30,.28],[76,.60,.25],[79,.86,.85]];
  writeWav('sfx/bracket-fanfare.wav', 1.8, (t, i) => {
    let s = 0;
    for (const [m, st, dur] of brkNotes) {
      if (t >= st && t < st + dur) {
        const dt = t - st, env = Math.min(1, dt / 0.01) * Math.exp(-dt * 1.8);
        s += (sq(t * midiFreq(m), 0.5) * 0.3 + tri(t * midiFreq(m)) * 0.35 + tri(t * midiFreq(m - 12)) * 0.25) * env;
      }
    }
    if (t >= 0.86 && t < 1.2) s += hashNoise(i >> 1) * Math.exp(-(t - 0.86) * 14) * 0.2;
    return s;
  });

  // Anime Impact Frame Sub-Bass + Transient Punch
  writeWav('sfx/impact-boom.wav', 0.55, (t, i) => {
    const f = 32 + 125 * Math.exp(-t * 26);
    const sub = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 5.2) * 0.85;
    const snap = hashNoise(i) * Math.exp(-t * 55) * 0.65;
    const crunch = sq(t * (180 * Math.exp(-t * 14)), 0.5) * Math.exp(-t * 22) * 0.3;
    return sub + snap + crunch;
  });

  // Clash Clang
  writeWav('sfx/clash-clang.wav', 0.42, (t, i) => {
    const ring = (Math.sin(2 * Math.PI * 1180 * t) + Math.sin(2 * Math.PI * 1790 * t) * 0.7 + Math.sin(2 * Math.PI * 2640 * t) * 0.5) * Math.exp(-t * 11) * 0.45;
    const hit = hashNoise(i) * Math.exp(-t * 48) * 0.55 + Math.sin(2 * Math.PI * 95 * t) * Math.exp(-t * 16) * 0.45;
    return ring + hit;
  });

  // Confuse Ray Eerie Hypnotic Sweep
  writeWav('sfx/confuse-ray.wav', 0.65, (t) => {
    const mod = Math.sin(2 * Math.PI * 15 * t) * 85;
    const f = 680 - t * 260 + mod;
    return (Math.sin(2 * Math.PI * f * t) * 0.5 + sq(t * f * 0.5, 0.25) * 0.25) * Math.sin(Math.min(1, t / 0.65) * Math.PI);
  });

  // Psychic Telekinetic Grip + Slam
  writeWav('sfx/psychic-grip.wav', 0.6, (t) => {
    const shimmer = (Math.sin(2 * Math.PI * (740 + Math.sin(t * 38) * 60) * t) + Math.sin(2 * Math.PI * 1110 * t) * 0.6) * Math.exp(-t * 3.5) * 0.4;
    const slam = t > 0.32 ? Math.sin(2 * Math.PI * (120 * Math.exp(-(t - 0.32) * 18)) * (t - 0.32)) * Math.exp(-(t - 0.32) * 10) * 0.65 : 0;
    return shimmer + slam;
  });

  // Ice Crystal Eruption + Shatter
  writeWav('sfx/ice-crystal.wav', 0.52, (t, i) => {
    const chimes = [1960, 2480, 3120, 3950].reduce((acc, f, k) => acc + Math.sin(2 * Math.PI * f * Math.max(0, t - k * 0.03)) * (t >= k * 0.03 ? Math.exp(-(t - k * 0.03) * 16) : 0), 0) * 0.25;
    const crackle = hashNoise(i) * Math.exp(-t * 14) * 0.38;
    return chimes + crackle;
  });

  // Frenzy Plant Root Eruption
  writeWav('sfx/frenzy-roots.wav', 0.65, (t, i) => {
    const rumble = Math.sin(2 * Math.PI * (62 + Math.sin(t * 40) * 12) * t) * Math.exp(-t * 3.2) * 0.6;
    const wood = [0.04, 0.16, 0.29].reduce((acc, st) => acc + (t >= st ? hashNoise(i >> 2) * Math.exp(-(t - st) * 28) * 0.45 : 0), 0);
    return rumble + wood;
  });

  // Pokéball Laser Recall / Flash Chime
  writeWav('sfx/pokeball-laser.wav', 0.45, (t) => {
    const f = t < 0.22 ? 480 + (t / 0.22) * 1240 : 1720 - ((t - 0.22) / 0.23) * 620;
    return (Math.sin(2 * Math.PI * f * t) * 0.5 + tri(t * f * 1.5) * 0.25) * Math.exp(-t * 3.8);
  });
}

// Execute all downloads & asset generation!
console.log('1/5 Downloading Pokémon packs & normalizing GBA sprites...');
let cursor = 0, completed = 0;
const failed = [];
await Promise.all(Array.from({length: 6}, async () => {
  while (cursor < NEEDED_IDS.length) {
    const id = NEEDED_IDS[cursor++];
    try {
      await ensurePokemon(id);
      completed++;
      if (completed % 10 === 0 || completed === NEEDED_IDS.length) console.log(`  Pokémon ${completed}/${NEEDED_IDS.length}`);
    } catch (e) {
      failed.push({id, err: e.message});
      console.error('  FAILED Pokémon', id, e.message);
    }
  }
}));

console.log('2/5 Downloading Showdown pixel trainer portraits & authoring YouTuber pixel portraits...');
fs.mkdirSync('dist/assets/trainers', {recursive: true});
fs.mkdirSync('dist/assets/npc/source', {recursive: true});
for (const t of SHOWDOWN_TRAINERS) {
  await saveRaw(`https://play.pokemonshowdown.com/sprites/trainers/${t}.png`, `trainers/${t}.png`);
  const npcPath = `dist/assets/npc/${t}.png`;
  if (!fs.existsSync(npcPath)) fs.writeFileSync(npcPath, drawOverworldSheet(SHOWDOWN_NPC_PALETTES[t]));
}
for (const spec of YOUTUBER_SPECS) {
  fs.writeFileSync(`dist/assets/trainers/${spec.id}.png`, drawPixelPortrait(spec));
  fs.writeFileSync(`dist/assets/npc/${spec.id}.png`, drawOverworldSheet(spec));
}

console.log('3/5 Downloading FireRed crowd NPC sheets...');
for (const name of FIRERED_NPCS) {
  const out = `dist/assets/npc/${name}.png`;
  if (fs.existsSync(out)) continue;
  const url = `https://raw.githubusercontent.com/pret/pokefirered/master/graphics/object_events/pics/people/${name}.png`;
  const buf = await get(url);
  fs.writeFileSync(`dist/assets/npc/source/${name}.png`, buf);
  const img = await loadImage(buf), canvas = createCanvas(img.width, img.height), c = canvas.getContext('2d');
  c.drawImage(img, 0, 0);
  const imgData = c.getImageData(0, 0, img.width, img.height), bg = [...imgData.data.slice(0, 4)];
  if (bg[3]) {
    for (let i = 0; i < imgData.data.length; i += 4) {
      if (imgData.data[i] === bg[0] && imgData.data[i + 1] === bg[1] && imgData.data[i + 2] === bg[2]) imgData.data[i + 3] = 0;
    }
    c.putImageData(imgData, 0, 0);
  }
  fs.writeFileSync(out, canvas.toBuffer('image/png'));
  addSource(`npc/${name}.png`, url);
}

console.log('4/5 Downloading Pokémon Showdown battle BGM tracks...');
await saveRaw('https://play.pokemonshowdown.com/audio/bw2-kanto-gym-leader.mp3', 'audio/battlegrounds-bgm.mp3');
await saveRaw('https://play.pokemonshowdown.com/audio/bw-rival.mp3', 'audio/rival-bgm.mp3');
await saveRaw('https://play.pokemonshowdown.com/audio/oras-rival.mp3', 'audio/tournament-bgm.mp3');

console.log('5/5 Building 8-bit victory fanfare, skit BGM, & arcade SFX WAVs...');
buildWavPack();

persist();
if (failed.length) {
  console.error('Failed Pokémon:', failed);
  process.exitCode = 1;
} else {
  console.log('ALL ASSETS DOWNLOADED & VERIFIED SUCCESSFULLY!');
}
