'use strict';
const A = require('./art.js');
const P = require('./props.js');
const { C, person, head } = A;

const W = 720, H = 1280, G = 793;
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function pushIn(ctx, lt, dur, from, to, cx, cy) {
  const k = from + (to - from) * (lt / dur);
  ctx.translate(cx == null ? W / 2 : cx, cy == null ? H * 0.46 : cy);
  ctx.scale(k, k);
  ctx.translate(-(cx == null ? W / 2 : cx), -(cy == null ? H * 0.46 : cy));
}

// 1 ---------------------------------------------------------------- gancho
function playaRetirada(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'warm');
  P.sun(ctx, 560, 210, 44, '#ffe3a0');
  P.cloud(ctx, 160, 180, 1.0); P.cloud(ctx, 520, 300, 0.7);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.10, 360, 620);
  P.mountain(ctx, 110, 470, 420, 140, '#3f6e7d');
  P.sea(ctx, W, 400, 492, t, { amp: 5 });
  P.wetSeabed(ctx, W, 492, H, t);
  P.rock(ctx, 92, 560, 1.0); P.rock(ctx, 640, 600, 1.3);
  P.fish(ctx, 180, 650, 1.0); P.fish(ctx, 560, 700, 0.85, '#9fc27a');
  P.boat(ctx, 585, 560, 0.7, t, { tilt: 0.35, col: '#4e8fb0' });
  P.palm(ctx, 54, G + 20, 1.1, t);
  person(ctx, { x: 330, y: G + 40, s: 1.34, skin: C.skin[1], shirt: '#e4e0d2', pants: '#4a6a86', mood: 'shock', hairStyle: 'curly', t });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.09);
  P.vignette(ctx, W, H, 0.38);
}

// 2 -------------------------------------------------------------- respuesta
function correr(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'warm');
  P.cloud(ctx, 220, 160, 0.9);
  const scroll = (lt * 70) % 400;
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.0, 360, 640);
  P.sea(ctx, W, 392, 470, t, { amp: 6 });
  P.waveWall(ctx, W, 520, 120, t, { x0: -40 });
  P.wetSeabed(ctx, W, 512, H, t);
  for (let i = 0; i < 3; i++) P.palm(ctx, 680 - i * 330 + scroll, G + 10, 0.85, t, true);
  person(ctx, { x: 318, y: G + 40, s: 1.32, skin: C.skin[1], shirt: '#e4e0d2', pants: '#4a6a86', mood: 'fear', hairStyle: 'curly', pose: 'run', t, flip: true });
  ctx.restore();
  P.labelChip(ctx, 'CORRER TIERRA ADENTRO', 360, 892, { size: 31, bg: 'rgba(28,16,48,0.9)' });
  P.fog(ctx, W, H, t, 0.1);
  P.vignette(ctx, W, H, 0.4);
}

// 3 -------------------------------------------------------- el mar que vuelve
function olaVuelve(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'storm');
  P.cloud(ctx, 200, 150, 0.9, 'rgba(210,214,230,0.6)');
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.09, 360, 600);
  P.sea(ctx, W, 300, 380, t, { amp: 7 });
  P.ground(ctx, W, H, 860, '#a99a72', '#7e7458');
  P.waveWall(ctx, W, 880, 520, t);
  // small boat for scale, tossed on the face of the wave
  P.boat(ctx, 128, 600, 0.55, t, { tilt: -0.5, col: '#d8674f' });
  ctx.restore();
  // arrow: goes out, then comes back
  const half = d / 2;
  const out = ease(clamp(lt / half, 0, 1));
  const back = ease(clamp((lt - half) / half, 0, 1));
  ctx.save();
  ctx.strokeStyle = C.yellow; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const ax = lt < half ? 190 + out * 300 : 490 - back * 300;
  const dir = lt < half ? 1 : -1;
  ctx.beginPath(); ctx.moveTo(lt < half ? 190 : 490, 896); ctx.lineTo(ax, 896); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax - dir * 28, 876); ctx.lineTo(ax, 896); ctx.lineTo(ax - dir * 28, 916); ctx.stroke();
  ctx.restore();
  P.vignette(ctx, W, H, 0.44);
}

// 4 ------------------------------------------------------------------ fecha
function fecha(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'deep');
  for (let i = 0; i < 60; i++) {
    const x = (i * 211) % W, y = (i * 97) % 700;
    ctx.fillStyle = `rgba(255,255,255,${0.2 + (i % 5) * 0.12})`;
    ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3) * 0.7, 0, 7); ctx.fill();
  }
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 480);
  P.sea(ctx, W, 300, 760, t, { amp: 4, light: '#1d5a74', deep: '#0e3850' });
  P.hispaniola(ctx, 360, 470, 1.18);
  const k = ease(clamp((lt - 0.5) / 0.9, 0, 1));
  if (k > 0) { ctx.globalAlpha = k; P.pin(ctx, 318, 428, 1.25, t); ctx.globalAlpha = 1; }
  ctx.restore();
  if (lt > 1.1) {
    const k2 = ease(clamp((lt - 1.1) / 0.6, 0, 1));
    ctx.save(); ctx.globalAlpha = k2;
    P.labelChip(ctx, 'COSTA NORTE · REPÚBLICA DOMINICANA', 360, 620, { size: 27 });
    ctx.restore();
  }
  if (lt > 2.0) {
    const k3 = ease(clamp((lt - 2.0) / 0.6, 0, 1));
    ctx.save(); ctx.globalAlpha = k3;
    ctx.translate(360, 790); ctx.scale(0.9 + k3 * 0.1, 0.9 + k3 * 0.1); ctx.translate(-360, -790);
    P.dateCard(ctx, 360, 790, [{ t: '4 DE AGOSTO', size: 46 }, { t: 'DE 1946', size: 46, col: C.yellow }], 400);
    ctx.restore();
  }
  P.vignette(ctx, W, H, 0.4);
}

// 5 ------------------------------------------------------------------ pueblo
function pueblo(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'day');
  P.sun(ctx, 150, 180, 40, '#fff0bc');
  P.cloud(ctx, 480, 160, 1.0); P.cloud(ctx, 180, 290, 0.65);
  ctx.save(); pushIn(ctx, lt, d, 1.12, 1.0, 360, 620);
  P.mountain(ctx, 600, 450, 420, 130, '#3f7a6a');
  P.sea(ctx, W, 418, 520, t, { amp: 6 });
  P.ground(ctx, W, H, 520, C.sand, C.sandDark);
  P.woodHouse(ctx, 140, 640, 0.68, { stilts: true });
  P.woodHouse(ctx, 560, 650, 0.74, { stilts: true, col: '#c08a56', roof: '#8d99a2' });
  P.woodHouse(ctx, 350, 700, 0.92, { stilts: true, col: '#a9713f' });
  P.palm(ctx, 660, 760, 1.15, t);
  P.palm(ctx, 48, 720, 0.9, t);
  P.boat(ctx, 190, 800, 0.8, t, { col: '#d8674f' });
  person(ctx, { x: 505, y: 812, s: 0.92, skin: C.skin[2], shirt: '#5d94b8', pants: '#48566e', mood: 'smile', hat: 'straw', t });
  person(ctx, { x: 258, y: 828, s: 0.98, skin: C.skin[1], shirt: '#e2d8bd', pants: '#6a5a44', mood: 'calm', hairStyle: 'curly', t });
  ctx.restore();
  P.labelChip(ctx, 'MATANZAS · PUEBLO DE PESCADORES', 360, 896, { size: 28 });
  P.fog(ctx, W, H, t, 0.08);
  P.vignette(ctx, W, H, 0.34);
}

// 6 ------------------------------------------------------------- casas madera
function casas(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'day');
  P.cloud(ctx, 540, 190, 0.8);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 300, 600);
  P.sea(ctx, W, 430, 500, t, { amp: 5 });
  P.ground(ctx, W, H, 500, C.sand, C.sandDark);
  P.palm(ctx, 650, 700, 1.0, t);
  P.woodHouse(ctx, 300, 760, 1.5, { stilts: true });
  P.net(ctx, 600, 700, 1.1);
  person(ctx, { x: 596, y: 790, s: 0.9, skin: C.skin[2], shirt: '#5d94b8', pants: '#48566e', mood: 'calm', hat: 'straw', t });
  ctx.restore();
  P.labelChip(ctx, 'CASAS DE MADERA, PEGADAS AL AGUA', 360, 896, { size: 27 });
  P.vignette(ctx, W, H, 0.34);
}

// 7 ------------------------------------------------------- la palabra maremoto
function palabraMaremoto(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'day');
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.0, 360, 620);
  P.sea(ctx, W, 440, 510, t, { amp: 5 });
  P.ground(ctx, W, H, 510, C.sand, C.sandDark);
  P.woodHouse(ctx, 620, 660, 0.6, { stilts: true });
  person(ctx, { x: 226, y: G + 10, s: 1.08, skin: C.skin[1], shirt: '#e2d8bd', pants: '#6a5a44', mood: 'calm', hairStyle: 'curly', t });
  person(ctx, { x: 470, y: G + 10, s: 1.08, skin: C.skin[2], shirt: '#5d94b8', pants: '#48566e', mood: 'calm', hat: 'straw', t });
  ctx.restore();
  const k = ease(clamp((lt - 0.5) / 0.6, 0, 1));
  if (k > 0) {
    ctx.save(); ctx.globalAlpha = k;
    ctx.translate(360, 280); ctx.scale(0.86 + k * 0.14, 0.86 + k * 0.14); ctx.translate(-360, -280);
    P.labelChip(ctx, '¿MAREMOTO?', 360, 280, { size: 52, bg: 'rgba(28,16,48,0.92)', fg: C.yellow });
    ctx.restore();
  }
  P.labelChip(ctx, 'NADIE EN EL PUEBLO CONOCÍA LA PALABRA', 360, 896, { size: 25 });
  P.vignette(ctx, W, H, 0.36);
}

// 8 -------------------------------------------------------------- el terremoto
function terremoto(ctx, t, lt, d) {
  const sh = Math.min(1, lt / 0.5) * (1 - clamp((lt - d + 0.8) / 0.8, 0, 1));
  ctx.save();
  ctx.translate(Math.sin(t * 47) * 11 * sh, Math.sin(t * 39 + 1) * 8 * sh);
  P.sky(ctx, W, H, 'storm');
  P.sea(ctx, W, 430, 510, t, { amp: 11 });
  P.ground(ctx, W, H, 510, '#b5a278', '#857a5c');
  P.woodHouse(ctx, 540, 690, 0.72, { stilts: true, roof: '#7f8b94' });
  ctx.save(); ctx.translate(180, 740); ctx.rotate(Math.sin(t * 6) * 0.07); ctx.translate(-180, -740);
  P.woodHouse(ctx, 180, 740, 0.86, { stilts: true });
  ctx.restore();
  P.crack(ctx, 300, 700, 1.1, 3);
  P.crack(ctx, 610, 760, 0.9, 7);
  P.palm(ctx, 672, 780, 1.0, t * 4);
  person(ctx, { x: 380, y: G + 30, s: 1.05, skin: C.skin[1], shirt: '#e2d8bd', pants: '#6a5a44', mood: 'fear', hairStyle: 'curly', pose: 'up', t });
  ctx.restore();
  // dust
  for (let i = 0; i < 16; i++) {
    const px = (i * 157 + t * 50) % W, py = 620 + ((i * 83) % 200) - Math.sin(t * 2 + i) * 20;
    ctx.fillStyle = `rgba(190,180,160,${0.1 + (i % 4) * 0.05})`;
    ctx.beginPath(); ctx.arc(px, py, 20 + (i % 5) * 9, 0, 7); ctx.fill();
  }
  if (lt > 1.4) {
    const k = ease(clamp((lt - 1.4) / 0.5, 0, 1));
    ctx.save(); ctx.globalAlpha = k;
    P.labelChip(ctx, 'MAGNITUD CERCANA A 8', 360, 250, { size: 36, bg: 'rgba(28,16,48,0.92)', fg: C.yellow });
    ctx.restore();
  }
  P.vignette(ctx, W, H, 0.45);
}

// 9 --------------------------------------------------------------- epicentro
function epicentro(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'storm');
  P.cloud(ctx, 520, 168, 0.8, 'rgba(206,212,228,0.5)');
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 560);
  // surface with a boat for scale
  P.sea(ctx, W, 322, 384, t, { amp: 7 });
  P.boat(ctx, 190, 344, 0.66, t, { float: true, col: '#d8674f' });
  // the water column dominates the frame
  ctx.fillStyle = P.grad(ctx, 0, 384, 0, 712, [[0, '#1b7e9c'], [1, '#07293a']]);
  ctx.fillRect(0, 382, W, 332);
  // seabed, with a step where the fault slipped
  ctx.beginPath();
  ctx.moveTo(0, H); ctx.lineTo(0, 700);
  ctx.quadraticCurveTo(170, 676, 344, 704);
  ctx.lineTo(344, 744); ctx.lineTo(392, 744);
  ctx.quadraticCurveTo(540, 762, W, 716);
  ctx.lineTo(W, H); ctx.closePath();
  A.fs(ctx, '#6d6140', 5.5);
  ctx.beginPath();
  ctx.moveTo(344, 704); ctx.lineTo(344, 744); ctx.lineTo(392, 744);
  ctx.lineWidth = 8; ctx.strokeStyle = A.OUT; ctx.lineJoin = 'round'; ctx.stroke();
  // shock rings rising from the fault
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 300, W, 420); ctx.clip();
  for (let i = 0; i < 4; i++) {
    const r = ((lt * 110 + i * 60) % 240);
    ctx.strokeStyle = `rgba(255,216,77,${0.9 * (1 - r / 240)})`;
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(368, 724, r, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
  P.labelChip(ctx, 'EPICENTRO: MAR ADENTRO', 360, 222, { size: 33, fg: C.yellow });
  P.labelChip(ctx, 'FRENTE A LA COSTA DE SAMANÁ', 360, 892, { size: 27 });
  P.vignette(ctx, W, H, 0.4);
}

// 10 ------------------------------------------------------------ el mar se va
function marSeAleja(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'storm');
  P.cloud(ctx, 190, 156, 0.9, 'rgba(206,212,228,0.55)');
  P.cloud(ctx, 560, 240, 0.65, 'rgba(206,212,228,0.45)');
  // the sea pulls back, then comes back in — matching the voice
  const half = d * 0.55;
  const out = ease(clamp(lt / half, 0, 1));
  const back = ease(clamp((lt - half) / (d - half), 0, 1));
  const waterline = 566 - out * 168 + back * 352;
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 640);
  P.mountain(ctx, 630, 420, 360, 110, '#3b6470');
  // bare bottom first, then everything sitting on it, then the water on top
  P.wetSeabed(ctx, W, 332, H, t);
  P.rock(ctx, 78, 648, 1.4);
  P.rock(ctx, 664, 700, 1.1);
  P.fish(ctx, 486, 722, 1.15);
  P.fish(ctx, 196, 806, 1.0, '#9fc27a');
  P.boat(ctx, 300, 752, 1.5, t, { tilt: 0.3 });
  P.boat(ctx, 596, 628, 0.95, t, { tilt: -0.26, col: '#4e8fb0' });
  P.sea(ctx, W, 332, waterline, t, { amp: back > 0 ? 6 + back * 7 : 6 });
  ctx.restore();
  // arrow follows the water
  ctx.save();
  ctx.strokeStyle = C.yellow; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const goingBack = lt >= half;
  const ax = goingBack ? 592 - back * 200 : 392 + out * 200;
  const x0 = goingBack ? 592 : 392;
  const dir = goingBack ? -1 : 1;
  ctx.beginPath(); ctx.moveTo(x0, 262); ctx.lineTo(ax, 262); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax - dir * 28, 242); ctx.lineTo(ax, 262); ctx.lineTo(ax - dir * 28, 282); ctx.stroke();
  ctx.restore();
  P.labelChip(ctx, goingBack ? 'Y VOLVIÓ CON MÁS FUERZA' : 'EL MAR SE ALEJA DE LA ORILLA',
              360, 892, { size: 28, fg: C.yellow });
  P.vignette(ctx, W, H, 0.42);
}

// 11 ------------------------------------------------------------- la ola entra
function olaEntra(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'storm');
  const k = ease(clamp(lt / (d * 0.78), 0, 1));
  ctx.save();
  ctx.translate(Math.sin(t * 31) * 6, 0);
  P.ground(ctx, W, H, 700, '#a99a72', '#7e7458');
  P.woodHouse(ctx, 150, 806, 0.78, { stilts: true });
  P.woodHouse(ctx, 562, 794, 0.70, { stilts: true, roof: '#7f8b94' });
  P.palm(ctx, 678, 830, 0.95, t * 3);
  // crest on screen from the first frame, then it comes down over the village
  P.waveWall(ctx, W, 530 + k * 400, 430, t);
  ctx.restore();
  P.rain(ctx, W, H, t, 45);
  if (lt > 0.7) {
    const k2 = ease(clamp((lt - 0.7) / 0.5, 0, 1));
    ctx.save(); ctx.globalAlpha = k2;
    P.labelChip(ctx, 'HASTA 2 KM TIERRA ADENTRO', 360, 182, { size: 34, fg: C.yellow });
    ctx.restore();
  }
  P.vignette(ctx, W, H, 0.46);
}

// 12 ---------------------------------------------------------------- 300 -> 8
function conteo(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'deep');
  const k = ease(clamp((lt - 0.6) / 1.6, 0, 1));
  // a mass of marks standing for the village, fading away
  const cols = 10, rows = 6, dx = 62, dy = 62;
  const x0 = W / 2 - (cols - 1) * dx / 2, y0 = 336;
  const total = cols * rows;
  const gone = Math.floor(k * total);
  function mark(x, y, col, sc) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.beginPath();
    ctx.moveTo(-20, 2); ctx.lineTo(-20, -15); ctx.lineTo(0, -34); ctx.lineTo(20, -15); ctx.lineTo(20, 2);
    ctx.closePath(); A.fs(ctx, col, 5);
    ctx.restore();
  }
  for (let i = 0; i < total; i++) {
    const r = Math.floor(i / cols), c = i % cols;
    ctx.globalAlpha = i < gone ? 0.17 : 1;
    mark(x0 + c * dx, y0 + r * dy, i < gone ? '#4b4663' : '#cf9a66', 1);
    ctx.globalAlpha = 1;
  }
  P.labelChip(ctx, 'DE UNAS 300 CONSTRUCCIONES', 360, 246, { size: 30 });
  // the eight that were left
  if (lt > 2.1) {
    const k2 = ease(clamp((lt - 2.1) / 0.55, 0, 1));
    ctx.save(); ctx.globalAlpha = k2;
    for (let i = 0; i < 8; i++) mark(112 + i * 71, 790 + (1 - k2) * 16, C.yellow, 1.12);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = k2;
    P.bigNumber(ctx, 'QUEDARON 8', 360, 884, 62, C.yellow);
    ctx.restore();
  }
  P.vignette(ctx, W, H, 0.42);
}

// 13 ------------------------------------------------------------------ archivo
function archivo(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'paper');
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 560);
  P.newspaper(ctx, 540, 690, 0.8, 0.16, 'LA PRENSA DE LA ÉPOCA', '1946');
  P.seismograph(ctx, 350, 460, 1.18, t);
  ctx.restore();
  P.labelChip(ctx, 'CENTRO NACIONAL DE SISMOLOGÍA', 360, 236, { size: 28 });
  P.labelChip(ctx, 'UASD', 360, 300, { size: 30, fg: C.yellow });
  P.vignette(ctx, W, H, 0.4);
}

// 14 ---------------------------------------------------------------- se discute
function seDiscute(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'paper');
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.0, 360, 560);
  P.newspaper(ctx, 212, 540, 0.78, -0.13, 'UNA FUENTE DICE', '¿?');
  P.newspaper(ctx, 512, 570, 0.78, 0.15, 'OTRA DICE', '¿?');
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.9 + Math.sin(t * 3) * 0.1;
  P.bigNumber(ctx, '?', 360, 806, 130, C.yellow);
  ctx.restore();
  P.labelChip(ctx, 'CUÁNTOS MURIERON: SIN CIFRA CERRADA', 360, 250, { size: 26 });
  P.vignette(ctx, W, H, 0.42);
}

// 15 ---------------------------------------------------------------- matancita
function matancita(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'day');
  P.sun(ctx, 586, 176, 44, '#fff0bc');
  P.cloud(ctx, 180, 182, 0.95);
  ctx.save(); pushIn(ctx, lt, d, 1.07, 1.0, 360, 650);
  P.mountain(ctx, 150, 470, 400, 120, '#3f7a6a');
  P.sea(ctx, W, 430, 512, t, { amp: 5 });
  P.ground(ctx, W, H, 512, '#d8c79c', '#b6a476');
  P.woodHouse(ctx, 120, 652, 0.60, { col: '#c89a62', roof: '#9fb0b8' });
  P.woodHouse(ctx, 612, 660, 0.64, { col: '#b5834f', roof: '#9fb0b8' });
  P.palm(ctx, 686, 790, 1.0, t);
  P.signPost(ctx, 360, 626, 0.95, 'MATANCITA');
  person(ctx, { x: 196, y: G + 32, s: 1.08, skin: C.skin[1], shirt: '#e8d9b8', pants: '#5b6f86', mood: 'smile', hairStyle: 'curly', t });
  person(ctx, { x: 536, y: G + 38, s: 1.1, skin: C.skin[2], shirt: '#5d94b8', pants: '#48566e', mood: 'smile', hat: 'straw', t });
  ctx.restore();
  P.labelChip(ctx, 'EL PUEBLO SE LEVANTÓ OTRA VEZ', 360, 896, { size: 28 });
  P.vignette(ctx, W, H, 0.32);
}

// 16 ------------------------------------------------------------------- ultimo
function ultimo(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'warm');
  P.sun(ctx, 300, 282, 54, '#ffd98f');
  P.cloud(ctx, 566, 200, 0.8);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 640);
  P.mountain(ctx, 620, 452, 380, 112, '#4b7f74');
  P.sea(ctx, W, 440, 560, t, { amp: 5 });
  P.ground(ctx, W, H, 560, '#e0cfa2', '#bda97c');
  P.palm(ctx, 668, 800, 1.15, t);
  P.boat(ctx, 112, 760, 0.8, t, { col: '#d8674f' });
  person(ctx, { x: 336, y: G + 38, s: 1.34, skin: C.skin[1], shirt: '#e8d9b8', pants: '#5b6f86', mood: 'calm', hairStyle: 'curly', t });
  ctx.restore();
  P.labelChip(ctx, 'EL ÚLTIMO MAREMOTO DEL PAÍS', 360, 232, { size: 32, fg: C.yellow });
  P.fog(ctx, W, H, t, 0.1);
  P.vignette(ctx, W, H, 0.36);
}

// 17 ------------------------------------------------------------ cierre (bucle)
function cierrePregunta(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'warm');
  P.sun(ctx, 566, 212, 44, '#ffe3a0');
  P.cloud(ctx, 180, 178, 0.85);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 340, 630);
  P.mountain(ctx, 110, 452, 400, 126, '#3f6e7d');
  P.sea(ctx, W, 392, 480, t, { amp: 5 });
  P.wetSeabed(ctx, W, 480, H, t);
  P.rock(ctx, 92, 572, 1.1);
  P.fish(ctx, 596, 668, 0.95);
  P.boat(ctx, 612, 756, 0.72, t, { tilt: 0.35, col: '#4e8fb0' });
  P.palm(ctx, 52, G + 44, 1.15, t);
  person(ctx, { x: 322, y: G + 40, s: 1.36, skin: C.skin[1], shirt: '#e4e0d2', pants: '#4a6a86', mood: 'look', hairStyle: 'curly', t });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.09);
  P.vignette(ctx, W, H, 0.4);
}

// 18 ---------------------------------------------------------------------- CTA
function cta(ctx, t, lt, d) {
  P.sky(ctx, W, H, 'dusk');
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.04, 360, 620);
  P.sea(ctx, W, 452, 600, t, { amp: 5, light: '#2c6f88', deep: '#123b50' });
  P.ground(ctx, W, H, 600, '#8e7c56', '#6a5c42');
  P.palm(ctx, 78, 812, 1.05, t, true);
  P.palm(ctx, 656, 836, 1.2, t, true);
  person(ctx, { x: 360, y: G + 48, s: 1.3, skin: C.skin[1], shirt: '#e4e0d2', pants: '#4a6a86', mood: 'smile', hairStyle: 'curly', t });
  ctx.restore();
  const items = ['COMENTA', 'COMPARTE', 'SÍGUEME'];
  items.forEach((s2, i) => {
    const k = ease(clamp((lt - 0.3 - i * 0.42) / 0.5, 0, 1));
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k;
    P.labelChip(ctx, s2, 360, 186 + i * 74, { size: 30, bg: 'rgba(28,16,48,0.9)', fg: i === 0 ? C.yellow : '#fff' });
    ctx.restore();
  });
  P.vignette(ctx, W, H, 0.4);
}

const SHOTS = [
  { a: 0.0,  b: 5.2,  f: playaRetirada },
  { a: 5.2,  b: 9.2,  f: correr },
  { a: 9.2,  b: 12.4, f: olaVuelve },
  { a: 12.4, b: 18.1, f: fecha },
  { a: 18.1, b: 22.4, f: pueblo },
  { a: 22.4, b: 24.8, f: casas },
  { a: 24.8, b: 28.3, f: palabraMaremoto },
  { a: 28.3, b: 33.0, f: terremoto },
  { a: 33.0, b: 36.2, f: epicentro },
  { a: 36.2, b: 40.0, f: marSeAleja },
  { a: 40.0, b: 43.4, f: olaEntra },
  { a: 43.4, b: 47.4, f: conteo },
  { a: 47.4, b: 52.9, f: archivo },
  { a: 52.9, b: 55.9, f: seDiscute },
  { a: 55.9, b: 60.2, f: matancita },
  { a: 60.2, b: 64.0, f: ultimo },
  { a: 64.0, b: 69.5, f: cierrePregunta },
  { a: 69.5, b: 999,  f: cta },
];

module.exports = { SHOTS, W, H, G };
