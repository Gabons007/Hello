'use strict';
// Dato curioso 29/12/2026 — las mas de 6.000 pictografias de la Reserva
// Antropologica Cuevas del Pomier (San Cristobal). Planos propios del dia.
const A = require('./art.js');
const P = require('./props.js');
const Z = require('./props_colonial.js');
const M = require('./props_pomier.js');
const { C } = A;

const W = 720, H = 1280, G = 793;      // G = linea de suelo (62% de la altura)
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fadeIn = (lt, d) => ease(lt / (d || 0.5));

function pushIn(ctx, lt, dur, from, to, cx, cy) {
  const k = from + (to - from) * ease(lt / Math.max(dur, 0.01));
  const X = cx == null ? W / 2 : cx, Y = cy == null ? H * 0.42 : cy;
  ctx.translate(X, Y); ctx.scale(k, k); ctx.translate(-X, -Y);
}

function noche(ctx) {
  ctx.fillStyle = (() => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#191134'); g.addColorStop(0.55, '#241a44'); g.addColorStop(1, '#120d22');
    return g;
  })();
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173) % W), y = 60 + ((i * 91) % 320);
    A.ell(ctx, x, y, 2.2, 2.2, 'rgba(255,255,255,0.65)', 0);
  }
}

function etiqueta(ctx, txt, x, y, opt) {
  P.labelChip(ctx, txt, x, y, Object.assign({ size: 30 }, opt || {}));
}

// --------------------------------------------- 1. la entrada (0.00-3.10)
function entrada(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.14, W / 2, 620);
  noche(ctx);
  M.cerro(ctx, 360, G + 40, 980, 560, '#2f3d4e');
  P.ground(ctx, W, H, G + 40, '#3b3350', '#241c38');
  M.bocaCueva(ctx, 388, G + 20, 1.9, { glow: 0.16 });

  // quien entra: linterna en alto, de espaldas a camara
  const x = 196 + ease(clamp(lt / 2.6, 0, 1)) * 52;
  M.haz(ctx, x + 40, 470, -0.12, 330, 120, 0.3);
  A.person(ctx, {
    x, y: G + 44, s: 1.44, t, shirt: '#3f6f9c', pants: '#2c3a58',
    skin: C.skin[2], pose: 'point', mood: 'calm', hairStyle: 'curly',
  });
  M.linterna(ctx, x + 66, 566, 1.05, -0.18);
  P.fog(ctx, W, H, t, 0.07);
  ctx.restore();
  P.vignette(ctx, W, H, 0.5);
}

// --------------------------------------- 2. el muro se enciende (3.10-6.45)
function revelado(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.16, 1.0, W / 2, 520);
  M.cuevaFondo(ctx, W, H);
  M.estalactita(ctx, 150, 170, 120, 46);
  M.estalactita(ctx, 566, 150, 96, 38);
  M.haz(ctx, -40, 760, -0.42, 620, 250, 0.26);
  P.ground(ctx, W, H, G + 60, '#4b3c58', '#2a2038');
  M.muroPicto(ctx, 360, 490, 1.12, clamp((lt - 0.25) / 2.3, 0, 1));
  P.fog(ctx, W, H, t, 0.05);
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt - 2.2, 0.5);
  etiqueta(ctx, 'MÁS DE 6.000 PICTOGRAFÍAS', 360, 820, { bg: 'rgba(201,116,58,0.95)' });
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.44);
}

// ------------------------------------------- 3. quienes fueron (6.45-11.40)
function tainos(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.1, 360, 560);
  M.cuevaFondo(ctx, W, H, { top: '#26192c', bot: '#160f1e' });
  M.estalactita(ctx, 470, 160, 108, 40);
  P.ground(ctx, W, H, G + 30, '#5a4a63', '#362b42');
  M.antorcha(ctx, 586, 600, 1.5, t);

  // el muro que estan pintando, a medio hacer
  M.muroPicto(ctx, 300, 470, 0.86, 0.55, { rock: '#54445f' });

  // dos personas del pueblo taino: una pinta, otra sostiene el pigmento
  A.person(ctx, {
    x: 236, y: G + 36, s: 1.4, t, shirt: '#a9683f', pants: '#8a5230',
    skin: C.skin[2], pose: 'point', mood: 'calm', hairStyle: 'long', hair: '#140c1c',
  });

  A.person(ctx, {
    x: 470, y: G + 40, s: 1.32, t, shirt: '#8d5a33', pants: '#73492a',
    skin: C.skin[3], pose: 'stand', mood: 'calm', hairStyle: 'short', hair: '#140c1c',
  });
  M.bote(ctx, 536, G + 14, 1.15, M.OCRE);

  P.fog(ctx, W, H, t, 0.05);
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt - 0.3, 0.45);
  etiqueta(ctx, 'LOS TAÍNOS', 360, 232, { bg: 'rgba(109,51,214,0.95)', size: 34 });
  ctx.globalAlpha = fadeIn(lt - 2.6, 0.5);
  etiqueta(ctx, 'vivían aquí antes de llegar Colón', 360, 300, { size: 27 });
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.42);
}

// ----------------------------------------- 4. que es un glifo (11.40-15.40)
function glifo(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.05, 1.18, 360, 470);
  M.cuevaFondo(ctx, W, H, { top: '#2a1f3a', bot: '#1a1226' });
  // panel grande, un solo glifo en primer plano pintandose
  ctx.beginPath();
  ctx.moveTo(52, 258); ctx.quadraticCurveTo(108, 184, 224, 206);
  ctx.quadraticCurveTo(366, 164, 492, 204);
  ctx.quadraticCurveTo(632, 178, 668, 272);
  ctx.quadraticCurveTo(700, 448, 660, 614);
  ctx.quadraticCurveTo(686, 714, 572, 742);
  ctx.quadraticCurveTo(354, 776, 162, 740);
  ctx.quadraticCurveTo(44, 756, 30, 646);
  ctx.quadraticCurveTo(14, 436, 52, 258);
  ctx.closePath();
  A.fs(ctx, M.ROCK, 6);
  M.picto(ctx, 'cara', 360, 450, 3.1, M.OCRE2, clamp(lt / 1.5, 0, 1));
  M.picto(ctx, 'sol', 150, 300, 1.2, M.OCRE, clamp((lt - 1.1) / 0.8, 0, 1));
  M.picto(ctx, 'rana', 574, 302, 1.15, M.OCRE, clamp((lt - 1.4) / 0.8, 0, 1));
  M.picto(ctx, 'espiral', 160, 620, 1.1, M.OCRE, clamp((lt - 1.7) / 0.8, 0, 1));
  M.picto(ctx, 'pez', 566, 626, 1.2, M.OCRE, clamp((lt - 2.0) / 0.8, 0, 1));
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt - 0.5, 0.45);
  etiqueta(ctx, 'PICTOGRAFÍA', 360, 812, { bg: 'rgba(201,116,58,0.95)', size: 34 });
  ctx.globalAlpha = fadeIn(lt - 1.5, 0.5);
  etiqueta(ctx, 'dibujo pintado sobre la roca', 360, 878, { size: 27 });
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.4);
}

// ------------------------------------------------ 5. donde esta (15.40-18.40)
function mapa(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.08, 360, 470);
  noche(ctx);
  ctx.globalAlpha = 0.9;
  P.hispaniola(ctx, 360, 470, 1.62, {});
  ctx.globalAlpha = 1;
  // San Cristobal: sur de la isla, al oeste de Santo Domingo
  P.pin(ctx, 360 + 118, 470 + 40, 1.8, t, C.red);
  A.ell(ctx, 360 + 214, 470 + 46, 11, 11, '#ffd84d', 4);
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt - 0.15, 0.4);
  etiqueta(ctx, 'RESERVA DEL POMIER', 360, 250, { bg: 'rgba(109,51,214,0.95)', size: 33 });
  ctx.globalAlpha = fadeIn(lt - 0.9, 0.45);
  etiqueta(ctx, 'San Cristóbal', 404, 660, { size: 29 });
  ctx.globalAlpha = fadeIn(lt - 1.4, 0.45);
  etiqueta(ctx, 'Santo Domingo', 574, 622, { size: 25, bg: 'rgba(40,28,62,0.9)' });
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.45);
}

// ------------------------------------------ 6. mas de 50 cuevas (18.40-21.20)
function cerro(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.12, 1.0, 360, 600);
  noche(ctx);
  M.cerro(ctx, 180, G + 30, 620, 420, '#2b3a46');
  M.cerro(ctx, 520, G + 36, 700, 520, '#35485a', [
    [-210, 70, 0.52], [-70, 160, 0.46], [80, 96, 0.5], [214, 206, 0.42], [-250, 230, 0.38],
  ]);
  M.cerro(ctx, 300, G + 44, 560, 330, '#3f5464', [
    [-150, 40, 0.5], [40, 86, 0.46], [196, 36, 0.44],
  ]);
  P.ground(ctx, W, H, G + 44, '#3a3350', '#221a34');
  P.fog(ctx, W, H, t, 0.1);
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt - 0.2, 0.4);
  P.bigNumber(ctx, '+50', 360, 300, 128, '#ffd84d');
  ctx.globalAlpha = fadeIn(lt - 0.7, 0.45);
  etiqueta(ctx, 'CUEVAS CON PINTURAS', 360, 400, { bg: 'rgba(109,51,214,0.95)', size: 31 });
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.45);
}

// -------------------------------------------- 7. febrero de 2025 (21.20-24.80)
function cordon(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.1, 360, 620);
  ctx.fillStyle = (() => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#5e6f86'); g.addColorStop(0.6, '#8ea0ae'); g.addColorStop(1, '#b8bfc0');
    return g;
  })();
  ctx.fillRect(0, 0, W, H);
  M.cerro(ctx, 420, G + 20, 760, 440, '#46604f', [[-120, 96, 0.5], [120, 150, 0.44]]);
  P.ground(ctx, W, H, G + 20, '#7e7f6a', '#575a4a');
  M.valla(ctx, 150, G + 24, 1.2);
  M.valla(ctx, 580, G + 24, 1.2);
  M.soldado(ctx, 262, G + 28, 1.42, t, { mood: 'calm' });
  M.soldado(ctx, 466, G + 24, 1.34, t, { mood: 'calm', shirt: '#56653f' });
  M.cinta(ctx, 360, 640, 760, 'NO PASAR   ·   NO PASAR   ·', t);
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt - 0.2, 0.4);
  P.dateCard(ctx, 360, 258, [
    { t: 'FEBRERO 2025', size: 44, col: '#ffd84d' },
    { t: 'cuevas acordonadas', size: 30 },
  ], 470);
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.4);
}

// -------------------------------------------- 8. la caliza al lado (24.80-28.20)
function canteraShot(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.08, 1.0, 400, 620);
  ctx.fillStyle = (() => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#6d7e92'); g.addColorStop(1, '#c0bfae');
    return g;
  })();
  ctx.fillRect(0, 0, W, H);
  M.cerro(ctx, 110, G + 10, 440, 360, '#44604e', [[20, 120, 0.42]]);
  M.cantera(ctx, W, G + 10, t);
  P.ground(ctx, W, H, G + 10, '#9b9a86', '#6b6a58');
  const dig = (Math.sin(t * 1.9) + 1) / 2;
  M.excavadora(ctx, 330, G + 20, 1.28, t, dig);
  M.polvo(ctx, 570, G - 46, 1.3, t, 7);
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt - 0.25, 0.4);
  etiqueta(ctx, 'EXTRACCIÓN DE CALIZA', 360, 250, { bg: 'rgba(212,73,63,0.95)', size: 33 });
  ctx.globalAlpha = fadeIn(lt - 1.1, 0.45);
  etiqueta(ctx, 'al lado de la reserva', 360, 318, { size: 27 });
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.4);
}

// ------------------------------------------------- 9. quien lo contó (28.20-31.60)
function prensa(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.12, 360, 470);
  noche(ctx);
  ctx.save();
  ctx.translate(360, 470); ctx.rotate(-0.04 + Math.sin(t * 0.9) * 0.012); ctx.translate(-360, -470);
  P.newspaper(ctx, 360, 500, 1.15, 0, 'DIARIO LIBRE', 'FEB. 2025');
  ctx.restore();
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt - 0.3, 0.4);
  etiqueta(ctx, 'CÓMO SE SABE', 360, 206, { bg: 'rgba(109,51,214,0.95)', size: 31 });
  ctx.globalAlpha = fadeIn(lt - 1.4, 0.45);
  etiqueta(ctx, 'el Ejército bloqueó los accesos', 360, 800, { size: 27 });
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.45);
}

// -------------------------------------------- 10. el informe oficial (31.60-35.00)
function informe(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.12, 1.0, 360, 480);
  noche(ctx);
  Z.documento(ctx, 360, 540, 1.45, { title: 'MEDIO AMBIENTE', rot: 0.03 });
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt - 0.2, 0.4);
  etiqueta(ctx, 'INFORME DEL MINISTERIO', 360, 184, { bg: 'rgba(109,51,214,0.95)', size: 31 });
  ctx.globalAlpha = fadeIn(lt - 1.5, 0.45);
  etiqueta(ctx, 'de Medio Ambiente', 360, 250, { size: 27 });
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.45);
}

// ------------------------------------------------- 11. la obra de 2003 (35.00-38.20)
function obra2003(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.1, 300, 520);
  M.cuevaFondo(ctx, W, H, { top: '#2b2038', bot: '#171024' });
  M.estalactita(ctx, 206, 160, 104, 40);
  M.muroPicto(ctx, 352, 512, 1.06, 1, { rock: '#56465f' });
  // el raspado se come parte del muro
  M.rayon(ctx, 206, 436, 1.35, clamp((lt - 0.8) / 1.3, 0, 1));
  M.rayon(ctx, 438, 600, 1.15, clamp((lt - 1.5) / 1.3, 0, 1));
  M.barandilla(ctx, W, G + 40, 1.0);
  P.fog(ctx, W, H, t, 0.05);
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt - 0.15, 0.4);
  P.dateCard(ctx, 360, 238, [
    { t: 'OBRA DE 2003', size: 42, col: '#ffd84d' },
    { t: 'abrió una cueva al turismo', size: 27 },
  ], 480);
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.44);
}

// -------------------------------------------------- 12. la vuelta (38.20-41.00)
function vuelta(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.12, 360, 540);
  M.cuevaFondo(ctx, W, H);
  M.estalactita(ctx, 128, 168, 118, 44);
  M.estalactita(ctx, 596, 152, 92, 36);
  M.salidaLuz(ctx, 360, 450, 2.05, t);
  // silueta en el umbral, mirando adentro
  ctx.globalAlpha = 0.92;
  A.person(ctx, {
    x: 360, y: G + 30, s: 1.5, t, shirt: '#2a2340', pants: '#201a33',
    skin: '#4a3a52', pose: 'stand', mood: 'calm', hairStyle: 'curly', hair: '#150d1e',
  });
  ctx.globalAlpha = 1;
  M.muroPicto(ctx, 46, 540, 0.62, 1, { rock: '#4d3e5c' });
  M.muroPicto(ctx, 676, 566, 0.62, 1, { rock: '#4d3e5c' });
  P.fog(ctx, W, H, t, 0.08);
  ctx.restore();
  P.vignette(ctx, W, H, 0.5);
}

// --------------------------------------------------- 13. cierre (41.00-43.73)
function cierre(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.1, 1.0, 360, 480);
  M.cuevaFondo(ctx, W, H, { top: '#271c3c', bot: '#140e22' });
  M.haz(ctx, -30, 700, -0.38, 600, 240, 0.22);
  M.muroPicto(ctx, 360, 480, 1.2, 1);
  P.fog(ctx, W, H, t, 0.05);
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt, 0.4);
  etiqueta(ctx, 'RESERVA CUEVAS DEL POMIER', 360, 232, { bg: 'rgba(109,51,214,0.95)', size: 29 });
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.42);
}

const SHOTS = [
  { a: 0.00, b: 3.10, f: entrada },
  { a: 3.10, b: 6.45, f: revelado },
  { a: 6.45, b: 11.40, f: tainos },
  { a: 11.40, b: 15.40, f: glifo },
  { a: 15.40, b: 18.40, f: mapa },
  { a: 18.40, b: 21.20, f: cerro },
  { a: 21.20, b: 24.80, f: cordon },
  { a: 24.80, b: 28.20, f: canteraShot },
  { a: 28.20, b: 31.60, f: prensa },
  { a: 31.60, b: 35.00, f: informe },
  { a: 35.00, b: 38.20, f: obra2003 },
  { a: 38.20, b: 41.00, f: vuelta },
  { a: 41.00, b: 44.20, f: cierre },
];

module.exports = { SHOTS, W, H, G };
