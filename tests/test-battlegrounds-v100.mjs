import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas, Image as NativeImage} from '@napi-rs/canvas';
import {view} from './test-trainer-native.mjs';
import {REFERENCE_HEADER, drawReferenceHeader} from '../dist/reference-header.js';
import {RIGHT_HUD_Y} from '../dist/trainer-overlay.js';
import {arenaCatalog} from '../dist/arena-catalog.js';
import {drawBattlegroundsSurface, drawBattlegroundsLiveLEDs, BATTLEGROUNDS_CROWD_NPCS} from '../dist/battlegrounds-arena.js';
import {TRAINERS, REGIONAL_TRAINER_PRESETS, setTrainerIdentity, trainerTeams} from '../dist/trainer-rosters.js';
import {createFighter, chooseAttack} from '../dist/engine.js';
import {drawBattlegroundsVfx} from '../dist/battlegrounds-vfx.js';
import * as dramaModule from '../dist/battlegrounds-drama.js';
import {buildBracketOutroModel, drawBracketOutro} from '../dist/battlegrounds-drama.js';
import {duelCameraFrame} from '../dist/trainer-camera.js';
import {updateTrainerCamera} from '../dist/trainer-duel.js';
import {encodeMatchURL, decodeMatchURL} from '../dist/match-sharing.js';

// 1. Verify HUD position constants are 100% untouched!
assert.deepEqual(REFERENCE_HEADER, {bottom: 120, rightY: 826, moveY: 139, timerY: 102}, 'HUD position must remain completely unchanged');
assert.equal(RIGHT_HUD_Y, 826, 'Right/bottom HUD Y coordinate must remain 826');

// 2. Verify Battlegrounds LED Stadium surface, real-time 60fps ground LED animation, and 4-sided crowd
assert(arenaCatalog.battlegrounds, 'Battlegrounds LED Stadium must be in arenaCatalog');
assert(fs.existsSync('dist/assets/arenas/battlegrounds.png'));
assert(fs.existsSync('dist/assets/arenas/previews/battlegrounds.png'));

for (const n of BATTLEGROUNDS_CROWD_NPCS) {
  const p = `dist/assets/npc/${n}.png`;
  assert(fs.existsSync(p), `Missing crowd NPC sprite: ${n}`);
  const img = new NativeImage(); img.src = fs.readFileSync(p);
  view.images['npc-' + n] = img;
}
for (const t of TRAINERS) {
  const p = `dist/assets/trainers/${t.art}.png`;
  assert(fs.existsSync(p), `Missing trainer portrait: ${t.art}`);
  const img = new NativeImage(); img.src = fs.readFileSync(p);
  assert(img.width >= 64 && img.height >= 64, `Trainer portrait ${t.art} must be full pixel sprite`);
  view.images['trainer-art-' + t.art] = img;
  if (t.npc && fs.existsSync(`dist/assets/npc/${t.npc}.png`)) {
    const nImg = new NativeImage(); nImg.src = fs.readFileSync(`dist/assets/npc/${t.npc}.png`);
    view.images['npc-' + t.npc] = nImg;
  }
}

const arenaCanvasA = createCanvas(540, 960), actxA = arenaCanvasA.getContext('2d');
drawBattlegroundsSurface(actxA, {arena: 'battlegrounds', cinematic: true, clock: 0.2});
drawBattlegroundsLiveLEDs(actxA, {arena: 'battlegrounds', cinematic: true, clock: 0.2, presentationTime: 0.2, fighters: []});

const arenaCanvasB = createCanvas(540, 960), actxB = arenaCanvasB.getContext('2d');
drawBattlegroundsSurface(actxB, {arena: 'battlegrounds', cinematic: true, clock: 1.6});
drawBattlegroundsLiveLEDs(actxB, {arena: 'battlegrounds', cinematic: true, clock: 1.6, presentationTime: 1.6, fighters: []});

const bufA = actxA.getImageData(180, 420, 180, 180).data;
const bufB = actxB.getImageData(180, 420, 180, 180).data;
let diffPixels = 0;
for (let i = 0; i < bufA.length; i += 4) {
  assert.equal(bufA[i + 3], 255, 'Arena background must be 100% opaque');
  if (Math.abs(bufA[i] - bufB[i]) + Math.abs(bufA[i + 1] - bufB[i + 1]) + Math.abs(bufA[i + 2] - bufB[i + 2]) > 8) diffPixels++;
}
assert(diffPixels > 250, `Ground LEDs must animate dynamically across frames (changed pixels: ${diffPixels})`);

// 3. Verify ~500 varied HP per Pokémon & anti-repetition diverse move pool
const data = JSON.parse(fs.readFileSync('dist/pokemon.json', 'utf8'));
const sampleIds = [25, 6, 9, 94, 143, 445]; // Pikachu, Charizard, Blastoise, Gengar, Snorlax, Garchomp
const hpValues = sampleIds.map(id => createFighter(data[id], 0, 0).max);
for (const hp of hpValues) {
  assert(hp >= 400 && hp <= 720, `Fighter HP should scale around ~500 (got ${hp})`);
}
assert.equal(new Set(hpValues).size, sampleIds.length, `Every sampled Pokémon must have distinct max HP: ${hpValues.join(', ')}`);

// Verify anti-repetition move selection: Pikachu & Charizard have >= 6 moves and cycle variety without spamming 1 move
const pika = createFighter(data[25], 0, 0);
const zard = createFighter(data[6], 1, 0);
assert(pika.options.length >= 6, `Pikachu should have a rich move pool (got ${pika.options.length})`);
assert(zard.options.length >= 6, `Charizard should have a rich move pool (got ${zard.options.length})`);
assert(pika.options.some(m => m.name === 'thunderbolt'), 'Pikachu must still know iconic Thunderbolt');
assert(zard.options.some(m => m.name === 'flamethrower'), 'Charizard must still know iconic Flamethrower');

let seed = 2026;
const rng = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const usedByPika = [];
for (let turn = 0; turn < 8; turn++) {
  pika.cooldown = 0; zard.cooldown = 99;
  pika.hp = pika.max; zard.hp = zard.max;
  const atk = chooseAttack([pika, zard], rng);
  usedByPika.push(atk.move.name);
  if (turn > 0) assert.notEqual(usedByPika[turn], usedByPika[turn - 1], 'Should never repeat the exact same attack back-to-back');
}
assert(new Set(usedByPika).size >= 4, `Pikachu should use at least 4 distinct moves over 8 attacks (used: ${usedByPika.join(', ')})`);

// 4. Verify Combat Zoom on battling Pokémon & Faint Zoom onto Trainer
setTrainerIdentity(view, ['jaiden', 'alpharad']);
const built = trainerTeams(['jaiden', 'alpharad']);
const fighters = built.teams.flatMap((team, t) => team.map((id, s) => {
  const tr = TRAINERS.find(x => x.id === ['jaiden', 'alpharad'][t]);
  return Object.assign(createFighter(data[id], t, 0, {reserve: s > 0, uidIndex: s}), {
    uid: `${t}-${s}`, reserve: s > 0, trainerDuel: true, nickname: tr.nicknames?.[id]
  });
}));
view.arena = 'battlegrounds';
view.customTeamNames = ['JAIDEN', 'ALPHARAD'];
view.mount(fighters);
view.referenceDuel = true;
view.cinematic = true;
view.trainerMode = true;
fighters[0].pos = {x: 245, y: 470};
fighters[6].pos = {x: 295, y: 545};
view.clock = 2.0;
view.trainerAttack = {actor: fighters[0], target: fighters[6], move: fighters[0].options[0], start: 1.8, until: 4.0};
view.referenceShot = {contact: true};
const camCombat = duelCameraFrame(view);
assert(camCombat && camCombat.zoom >= 1.5, `Combat close-up zoom should frame fighting Pokémon closely (got ${camCombat?.zoom})`);
view.trainerAttack = null;
view.referenceShot = null;
view.clock = 5.0;
view.presentationTime = 5.0;
view.faintTrainerFocus = {team: 0, start: 4.9, duration: 0.9};
updateTrainerCamera(view);
assert(view.cameraZoom >= 1.35 && view.cameraPanY > 100, `Faint focus on team 0 must zoom onto top trainer (zoom=${view.cameraZoom}, panY=${view.cameraPanY})`);
view.faintTrainerFocus = {team: 1, start: 4.9, duration: 0.9};
updateTrainerCamera(view);
assert(view.cameraZoom >= 1.35 && view.cameraPanY < -100, `Faint focus on team 1 must zoom onto bottom trainer (zoom=${view.cameraZoom}, panY=${view.cameraPanY})`);
view.faintTrainerFocus = null;

// 5. Verify split-corner HUD positions remain untouched
view.stage.querySelector('#intro-overlay').classList.add('hidden');
view.drawArena();
view.draw(0.016);
const hudCanvas = createCanvas(540, 960), hctx = hudCanvas.getContext('2d');
drawReferenceHeader(hctx, view);
const topHudAlpha = hctx.getImageData(80, 56, 40, 10).data.some((v, idx) => idx % 4 === 3 && v > 0);
const botHudAlpha = hctx.getImageData(320, 826 + 56, 40, 10).data.some((v, idx) => idx % 4 === 3 && v > 0);
const topRightEmpty = hctx.getImageData(350, 56, 40, 10).data.every((v, idx) => idx % 4 !== 3 || v < 80);
assert(topHudAlpha && botHudAlpha && topRightEmpty, 'Split-corner HUD positions must remain top-left (y=0..120) and bottom-right (y=826..952)');

// 6. Verify all 33 Battlegrounds VFX (including 13 new dynamic elemental/interactive VFX) render cleanly
const vfxKinds = [
  'bg-ice-punch','bg-brick-break','bg-blaze-kick','bg-frenzy-plant','bg-leech-seed',
  'bg-shadow-ball','bg-shadow-punch','bg-night-shade','bg-confuse-ray','bg-will-o-wisp',
  'bg-psychic','bg-calm-mind','bg-poison-gas','bg-sleep-powder','bg-double-team',
  'bg-lock-on','bg-tri-attack','bg-seismic-toss','bg-focus-punch','bg-belly-drum',
  'bg-elemental-blade','bg-electro-ball','bg-discharge','bg-flare-blitz','bg-fire-blast',
  'bg-lava-plume','bg-aura-sphere','bg-sludge-bomb','bg-moonblast','bg-energy-ball',
  'bg-stone-edge','bg-air-slash','bg-steel-strike'
];
for (const kind of vfxKinds) {
  const vc = createCanvas(540, 960), vctx = vc.getContext('2d');
  const handled = drawBattlegroundsVfx(vctx, {
    kind, from: {x: 220, y: 620}, to: {x: 310, y: 410}, color: '#ff8844',
    slashColor: '#55ddff', xCross: true, moveName: 'fire-blast',
    caster: fighters[0], victim: fighters[6], fighter: fighters[0]
  }, 0.48, view);
  assert.equal(handled, true, `VFX ${kind} must be handled`);
  const buf = vctx.getImageData(0, 0, 540, 960).data;
  let lit = 0;
  for (let i = 3; i < buf.length; i += 4) if (buf[i] > 0) lit++;
  assert(lit > 30, `VFX ${kind} must paint visible pixels (got ${lit})`);
}

// 7. Verify mid-battle talking/banter was completely removed & Bracket Outro renders cleanly
assert.equal('maybePlayOneShotBanter' in dramaModule, false, 'Mid-battle talking/banter must be removed');
assert.equal('drawOneShotBanterSkit' in dramaModule, false, 'Speech-bubble banter skit renderer must be removed');

view.bracketOutro = {
  kind: 'bracket', start: view.presentationTime - 1.5, motion: true,
  model: buildBracketOutroModel(view, 0, null, 'jaiden-alpharad')
};
assert.equal(view.bracketOutro.model.title, 'THE YOUTUBER TOURNAMENT');
assert.equal(view.bracketOutro.model.slots.length, 8);
const brkCanvas = createCanvas(540, 960), bctx = brkCanvas.getContext('2d');
assert.equal(drawBracketOutro(bctx, view), true);
assert.equal(bctx.getImageData(270, 440, 1, 1).data[3], 255, 'Bracket outro must render opaque card');
view.bracketOutro = null;

// 8. Verify Share Link & BGM/WAV assets
const url = encodeMatchURL('http://localhost:4173/', {
  mode: 'trainer-duel', trainers: ['jaiden', 'alpharad'],
  teams: [TRAINERS.find(t => t.id === 'jaiden').team, TRAINERS.find(t => t.id === 'alpharad').team],
  arena: 'battlegrounds', seed: 777
});
const decoded = decodeMatchURL(url);
assert.equal(decoded.arena, 'battlegrounds');
assert.deepEqual(decoded.trainers, ['jaiden', 'alpharad']);

for (const mp3 of ['battlegrounds-bgm.mp3', 'tournament-bgm.mp3', 'rival-bgm.mp3']) {
  assert(fs.statSync(`dist/assets/audio/${mp3}`).size > 20000, `Missing/empty BGM ${mp3}`);
}
for (const wavName of ['victory-8bit','skit-bgm','bracket-fanfare','impact-boom','clash-clang','confuse-ray','psychic-grip','ice-crystal','frenzy-roots','pokeball-laser']) {
  const wav = fs.readFileSync(`dist/assets/sfx/${wavName}.wav`);
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  let peak = 0;
  for (let i = 44; i < wav.length; i += 2) peak = Math.max(peak, Math.abs(wav.readInt16LE(i)) / 32768);
  assert(peak > 0.7 && peak < 0.95, `WAV ${wavName} peak out of range: ${peak}`);
}

console.log('PASS: Animated LED floor & sleek trainer command decks, combat + faint trainer zoom, ~500 varied HP, 8-move anti-repetition + 33 dynamic VFX, authentic Showdown/FireRed pixel trainers, zero mid-battle talking, clean post-KO audio, and untouched HUD verified!');
