'use strict';
// EL ESPÍRITU DE OVIEDO — PARTE 2: las voces del patio dicen el nombre de
// Mercedes, y Mercedes cuenta de qué año viene el pueblo.
// Encuadres propios: ninguno repetido de la parte 1.
const A = require('./art.js');
const P = require('./props.js');
const K = require('./props_colonial.js');
const M = require('./props_moca.js');
const O = require('./props_oviedo.js');
const Q = require('./props_oviedo_p2.js');
const { C } = A;

const W = 720, H = 1280, G = 793;
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function pushIn(ctx, lt, dur, from, to, cx, cy) {
  const k = from + (to - from) * ease(lt / Math.max(dur, 0.01));
  ctx.translate(cx == null ? W / 2 : cx, cy == null ? H * 0.42 : cy);
  ctx.scale(k, k);
  ctx.translate(-(cx == null ? W / 2 : cx), -(cy == null ? H * 0.42 : cy));
}
function rot(ctx, texto, y, opt = {}) {
  P.labelChip(ctx, texto, 360, y == null ? 186 : y, Object.assign({ size: 32 }, opt));
}
function rotAmarillo(ctx, texto, y, size) {
  P.labelChip(ctx, texto, 360, y == null ? 186 : y, {
    size: size || 32, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });
}
function noche(ctx, opt = {}) {
  O.cieloNoche(ctx, W, H, opt);
  P.mountain(ctx, 140, opt.hor || 470, 470, 136, '#221a42');
  P.mountain(ctx, 600, opt.hor || 470, 420, 104, '#1d1540');
}

// ============================ 1. GANCHO (0.00 – 4.80)
// El patio vacío visto desde fuera, entre los barrotes. A mitad del plano
// aparecen las siluetas: no hay nadie, pero se oye a mucha gente.
function patioVacioPeroSeOye(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 20 });
  O.pisoPatio(ctx, W, H, 640);
  ctx.save(); ctx.globalAlpha = 0.5;
  O.liceoFachada(ctx, 360, 640, 0.78, { luz: false });
  ctx.restore();
  O.canasta(ctx, 596, 648, 0.62);
  const k = ease(clamp((lt - 2.05) / 1.1, 0, 1));
  Q.coroRezando(ctx, [150, 250, 352, 452, 556], 700, 0.62, t, k * 0.85);
  Q.barrotesDelante(ctx, W, H, { paso: 112, grosor: 19, travesanos: [330, 905] });
  P.fog(ctx, W, H, t, 0.22);
  if (k < 0.35) rot(ctx, 'NO HAY NADIE', 186);
  else rotAmarillo(ctx, 'PERO SE OYE GENTE', 186);
  P.vignette(ctx, W, H, 0.52);
}

// ============================ 2. Yoel se quedó quieto (4.80 – 7.55)
function yoelQuieto(ctx, t, lt, d) {
  noche(ctx, { hor: 540, estrellas: 14 });
  O.pisoPatio(ctx, W, H, 700, { col: '#352c4c' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 300, 640);
  O.yoel(ctx, { x: 292, y: G, s: 1.35, t, pose: 'stand' });
  O.verjaTubos(ctx, 380, 720, G, { h: 190, col: '#3f3760' });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.18);
  rot(ctx, 'SE QUEDÓ QUIETO', 180);
  P.vignette(ctx, W, H, 0.5);
}

// ============================ 3. una voz dijo un nombre (7.55 – 10.00)
function unaVozDijo(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 12 });
  O.pisoPatio(ctx, W, H, 640, { col: '#3a3153' });
  P.grad(ctx, 0, 330, 0, 760, [[0, 'rgba(126,98,196,0)'], [0.45, 'rgba(126,98,196,0.30)'],
    [1, 'rgba(126,98,196,0)']]);
  ctx.fillRect(0, 330, W, 430);
  Q.coroRezando(ctx, [148, 272, 396, 520, 626], 660, 0.72, t, 1);
  O.ondasSonido(ctx, 300, 500, t, 1, '#ffd84d');
  const k = ease(clamp((lt - 0.7) / 0.8, 0, 1));
  if (k > 0.02) {
    ctx.save(); ctx.globalAlpha = k;
    P.labelChip(ctx, 'EL NOMBRE DE SU ABUELA', 360, 862, {
      size: 29, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
    });
    ctx.restore();
  }
  Q.barrotesDelante(ctx, W, H, { paso: 150, grosor: 15, alpha: 0.55, travesanos: [360] });
  rot(ctx, 'UNA VOZ DIJO UN NOMBRE', 186);
  P.vignette(ctx, W, H, 0.5);
}

// ============================ 4. gancho de retención 1 (10.00 – 14.25)
function preguntaUno(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#1b1338'], [1, '#3b2c66']]);
  ctx.fillRect(0, 0, W, H);
  O.pisoPatio(ctx, W, H, 700, { col: '#453a68' });
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.0, 360, 560);
  Q.coroRezando(ctx, [132, 246, 360, 474, 588], 700, 0.78, t, 1);
  ctx.restore();
  O.ondasSonido(ctx, 360, 520, t, 0.9, 'rgba(255,216,77,0.8)');
  P.fog(ctx, W, H, t, 0.24);
  rotAmarillo(ctx, '¿POR QUÉ SABEN SU NOMBRE?', 186, 31);
  P.vignette(ctx, W, H, 0.55);
}

// ============================ 5. gancho de retención 2 (14.25 – 16.75)
function preguntaDos(ctx, t, lt, d) {
  noche(ctx, { hor: 600, estrellas: 16 });
  P.ground(ctx, W, H, 760, '#332a4a', '#271f3c');
  const pulso = 0.55 + Math.sin(t * 2.1) * 0.35;
  Q.casaVentanaEncendida(ctx, 360, 760, 1.5, pulso);
  P.fog(ctx, W, H, t, 0.2);
  rotAmarillo(ctx, '¿Y QUÉ LE PASA A ELLA?', 186, 31);
  P.vignette(ctx, W, H, 0.52);
}

// ============================ 6. quién es Yoel (16.75 – 20.95)
function quienEsYoel(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 18 });
  P.ground(ctx, W, H, G, '#3a3052', '#2b2340');
  P.woodHouse(ctx, 120, G, 0.6, { roof: '#8d8597', col: '#6b5340' });
  P.woodHouse(ctx, 620, G, 0.6, { roof: '#8d8597', col: '#6b5340' });
  P.palm(ctx, 672, G - 8, 0.72, 0.4);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 680);
  O.yoel(ctx, { x: 360, y: G, s: 1.5, t });
  ctx.restore();
  M.fichaDato(ctx, 360, 902, 600, ['YOEL · 15 AÑOS', 'Oviedo, Pedernales'], { size: 29 });
  rot(ctx, 'QUIÉN ES', 180);
  P.vignette(ctx, W, H, 0.44);
}

// ============================ 7. ganó la A (20.95 – 24.85)
function ganoLaA(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#17112f'], [1, '#2a2048']]);
  ctx.fillRect(0, 0, W, H);
  O.pisoPatio(ctx, W, H, 700, { col: '#342b4c' });
  ctx.save(); ctx.globalAlpha = 0.5;
  O.yoel(ctx, { x: 360, y: 700, s: 1.0, t });
  ctx.restore();
  const k = ease(clamp(lt / 0.6, 0, 1));
  ctx.save(); ctx.globalAlpha = 0.34;
  K.tarjetaOpcion(ctx, 360, 520, 620, 'B', 'Yoel corre a buscar a Mercedes',
    { badge: '#2d58a8', size: 24 });
  ctx.restore();
  ctx.save();
  ctx.shadowColor = `rgba(255,216,77,${0.6 * k})`; ctx.shadowBlur = 26;
  K.tarjetaOpcion(ctx, 360, 400, 640, 'A', 'Yoel se para a escuchar',
    { badge: '#d4493f', size: 27 });
  ctx.restore();
  M.fichaDato(ctx, 360, 880, 560, ['GANÓ LA A', 'se quedó a escuchar'], { size: 30 });
  rotAmarillo(ctx, 'USTEDES VOTARON', 180);
  P.vignette(ctx, W, H, 0.46);
}

// ============================ 8. suena como un rezo (24.85 – 28.05)
function elRezo(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 10 });
  O.pisoPatio(ctx, W, H, 620, { col: '#41365f' });
  P.grad(ctx, 0, 300, 0, 780, [[0, 'rgba(132,104,204,0)'], [0.42, 'rgba(132,104,204,0.26)'],
    [1, 'rgba(132,104,204,0)']]);
  ctx.fillRect(0, 300, W, 480);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 620);
  Q.coroRezando(ctx, [120, 228, 336, 444, 552, 648], 700, 0.7, t, 1);
  Q.coroRezando(ctx, [180, 300, 420, 540], 614, 0.5, t + 1.3, 1,
    { col: '#3a2d63', alpha: 0.8 });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.3);
  M.fichaDato(ctx, 360, 880, 600, ['SUENA COMO UN REZO', 'mucha gente hablando bajito'],
    { size: 28 });
  rot(ctx, 'LO QUE OYE', 186);
  P.vignette(ctx, W, H, 0.54);
}

// ============================ 9. se entiende un nombre (28.05 – 31.80)
function elNombre(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#17102f'], [1, '#332551']]);
  ctx.fillRect(0, 0, W, H);
  O.pisoPatio(ctx, W, H, 700, { col: '#40365e' });
  ctx.save(); ctx.globalAlpha = 0.8;
  Q.coroRezando(ctx, [150, 290, 430, 570], 740, 0.62, t, 1, { col: '#3e3070' });
  ctx.restore();
  O.ondasSonido(ctx, 360, 600, t, 1, '#ffd84d');
  const k = ease(clamp((lt - 1.0) / 0.9, 0, 1));
  if (k > 0.02) {
    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(360, 520); ctx.scale(0.86 + 0.14 * k, 0.86 + 0.14 * k); ctx.translate(-360, -520);
    P.bigNumber(ctx, 'MERCEDES', 360, 520, 72, '#ffd84d');
    ctx.restore();
  }
  P.fog(ctx, W, H, t, 0.2);
  rot(ctx, 'SE ENTIENDE UN NOMBRE', 186);
  P.vignette(ctx, W, H, 0.5);
}

// ============================ 10. Mercedes es su abuela (31.80 – 33.75)
function esSuAbuela(ctx, t, lt, d) {
  noche(ctx, { hor: 560, estrellas: 12 });
  O.cocinaInterior(ctx, W, H, 700);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 700);
  O.mercedes(ctx, { x: 360, y: G, s: 1.42, t });
  ctx.restore();
  P.labelChip(ctx, 'MERCEDES · SU ABUELA', 360, 886, {
    size: 30, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });
  P.vignette(ctx, W, H, 0.44);
}

// ============================ 11. sale corriendo (33.75 – 35.50)
function saleCorriendo(ctx, t, lt, d) {
  Q.calleNoche(ctx, W, H, 600, t);
  const x = 250 + ease(clamp(lt / 1.6, 0, 1)) * 190;
  Q.lineasVelocidad(ctx, x - 70, G - 130, 1.1, t);
  O.yoel(ctx, { x, y: G, s: 1.2, t, pose: 'run' });
  P.fog(ctx, W, H, t, 0.14);
  rotAmarillo(ctx, 'SALE CORRIENDO', 186);
  P.vignette(ctx, W, H, 0.46);
}

// ============================ 12. la cocina (35.50 – 38.10)
function laCocina(ctx, t, lt, d) {
  O.cocinaInterior(ctx, W, H, 690);
  O.fogon(ctx, 196, G, 1.0, t);
  Q.grecaCafe(ctx, 196, G - 56, 1.05, t);
  Q.tazaCafe(ctx, 300, G - 4, 1.0);
  O.mercedes(ctx, { x: 470, y: G, s: 1.18, t, flip: true });
  M.fichaDato(ctx, 360, 898, 580, ['ESTÁ BIEN', 'colando café en la cocina'], { size: 28 });
  rot(ctx, 'LA CASA DE MERCEDES', 186);
  P.vignette(ctx, W, H, 0.42);
}

// ============================ 13. le pregunta (38.10 – 40.60)
function lePregunta(ctx, t, lt, d) {
  O.cocinaInterior(ctx, W, H, 700);
  O.yoel(ctx, { x: 240, y: G, s: 1.12, t });
  O.mercedes(ctx, { x: 520, y: G, s: 1.1, t, flip: true });
  const k = ease(clamp(lt / 0.5, 0, 1));
  ctx.save(); ctx.globalAlpha = k;
  K.bocadillo(ctx, 360, 430, 560, ['¿Qué había aquí antes', 'de que estuviéramos nosotros?'],
    { size: 27, px: 250 });
  ctx.restore();
  rot(ctx, 'LA PREGUNTA DE YOEL', 186);
  P.vignette(ctx, W, H, 0.42);
}

// ============================ 14. la fecha (40.60 – 45.62)
function laFecha(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#17122f'], [1, '#2a2148']]);
  ctx.fillRect(0, 0, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.08, 1.0, 360, 520);
  P.dateCard(ctx, 360, 520, [
    { t: 'DICIEMBRE', size: 54, col: '#ffffff' },
    { t: 'DE 1957', size: 70, col: '#ffd84d' },
  ], 540);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.7;
  O.mercedes(ctx, { x: 568, y: 806, s: 0.82, t, flip: true });
  ctx.restore();
  M.fichaDato(ctx, 360, 898, 600, ['LA FECHA QUE DA MERCEDES'], { size: 29 });
  rot(ctx, 'DE AHÍ VIENE EL PUEBLO', 186);
  P.vignette(ctx, W, H, 0.46);
}

// ============================ 15. la ley (45.62 – 48.40)
function laLey(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#191331'], [1, '#2d2350']]);
  ctx.fillRect(0, 0, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 540);
  Q.gacetaLey(ctx, 360, 540, 1.3, {
    titulo: 'LEY DE 1957', resalte: 'Provincia de Pedernales',
  });
  ctx.restore();
  M.fichaDato(ctx, 360, 898, 620, ['UNA LEY DE 1957', 'creó la provincia de Pedernales'],
    { size: 28 });
  rot(ctx, 'ESTÁ EN LA LEY', 186);
  P.vignette(ctx, W, H, 0.44);
}

// ============================ 16. y Oviedo, municipio (48.40 – 50.86)
function oviedoMunicipio(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#17122f'], [1, '#2a2148']]);
  ctx.fillRect(0, 0, W, H);
  const k = ease(clamp(lt / 1.1, 0, 1));
  Q.mapaPedernales(ctx, 360, 540, 1.25, {
    puntos: [
      { dx: -74, dy: 58, t: 'PEDERNALES', size: 21, lx: -36, ly: -48 },
      { dx: 62, dy: 20, t: 'OVIEDO', size: 23, ly: -48, bg: 'rgba(255,216,77,0.97)' },
    ],
  });
  ctx.save(); ctx.globalAlpha = k;
  P.labelChip(ctx, 'DOS MUNICIPIOS', 360, 790, { size: 26, bg: 'rgba(123,63,228,0.96)' });
  ctx.restore();
  M.fichaDato(ctx, 360, 898, 620, ['LA MISMA LEY', 'hizo municipio a Oviedo'], { size: 28 });
  rot(ctx, 'OVIEDO, MUNICIPIO', 186);
  P.vignette(ctx, W, H, 0.44);
}

// ============================ 17. nueve años después (50.86 – 54.90)
function nueveAnos(ctx, t, lt, d) {
  O.cieloCiclon(ctx, W, H, t);
  P.ground(ctx, W, H, 880, '#3b2d4e', '#2d2240');
  const k = ease(clamp((lt - 0.5) / 1.8, 0, 1));
  ctx.save(); ctx.globalAlpha = 1 - k * 0.75;
  O.filaCasas(ctx, W, 880, 0.72, { xs: [140, 360, 580] });
  ctx.restore();
  O.espiralCiclon(ctx, 360, 640, 1.15, t, k);
  Q.saltoAnos(ctx, 360, 420, '1957', '1966', k, { size: 78, sep: 180 });
  P.rain(ctx, W, H, t, 110);
  M.fichaDato(ctx, 360, 898, 620, ['NUEVE AÑOS DESPUÉS', 'el ciclón se llevó el pueblo'],
    { size: 28 });
  rot(ctx, 'NUEVE AÑOS', 186);
  P.vignette(ctx, W, H, 0.5);
}

// ============================ 18. mil quinientos heridos (54.90 – 58.90)
function milQuinientos(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#16102e'], [1, '#291f47']]);
  ctx.fillRect(0, 0, W, H);
  P.newspaper(ctx, 360, 420, 1.22, -0.03, 'LISTÍN DIARIO', '1.500');
  const k = ease(clamp((lt - 0.9) / 1.8, 0, 1));
  Q.filaHeridos(ctx, 108, 640, 12, 3, 42, k);
  M.fichaDato(ctx, 360, 884, 640, ['LO QUE PUBLICÓ EL LISTÍN', 'mil quinientos heridos'],
    { size: 28 });
  rot(ctx, 'DATO DE LA PRENSA DE 1966', 186, { size: 28 });
  P.vignette(ctx, W, H, 0.44);
}

// ============================ 19. por qué la conocen (58.90 – 62.20)
function porQueLaConocen(ctx, t, lt, d) {
  O.cocinaInterior(ctx, W, H, 700);
  O.yoel(ctx, { x: 230, y: G, s: 1.1, t });
  O.mercedes(ctx, { x: 520, y: G, s: 1.08, t, flip: true });
  const k = ease(clamp(lt / 0.5, 0, 1));
  ctx.save(); ctx.globalAlpha = k;
  K.bocadillo(ctx, 360, 430, 580, ['¿Por qué esas voces', 'saben cómo te llamas?'],
    { size: 28, px: 240 });
  ctx.restore();
  rotAmarillo(ctx, 'YOEL PREGUNTA', 186);
  P.vignette(ctx, W, H, 0.42);
}

// ============================ 20. yo estaba ahí esa noche (62.20 – 66.20)
function yoEstabaAhi(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#191231'], [1, '#2c2150']]);
  ctx.fillRect(0, 0, W, H);
  // la niña de 1966 detrás, en sombra
  const k = ease(clamp((lt - 0.8) / 1.4, 0, 1));
  ctx.save(); ctx.globalAlpha = 0.22 + 0.3 * k;
  O.mercedesNina(ctx, { x: 512, y: 980, s: 1.5, t });
  P.labelChip(ctx, '1966', 512, 560, { size: 26, bg: 'rgba(123,63,228,0.96)' });
  ctx.restore();
  O.mercedes(ctx, { x: 250, y: 1010, s: 1.3, t });
  K.bocadillo(ctx, 380, 420, 560, ['Porque yo estaba ahí', 'esa noche.'], { size: 29, px: 260 });
  P.fog(ctx, W, H, t, 0.16);
  rot(ctx, 'LO QUE CONTESTA MERCEDES', 186, { size: 29 });
  P.vignette(ctx, W, H, 0.46);
}

// ============================ 21. ¿te quedaste a escuchar? (66.20 – 68.65)
function teQuedaste(ctx, t, lt, d) {
  O.cocinaInterior(ctx, W, H, 690);
  O.mercedes(ctx, { x: 470, y: G, s: 1.3, t, flip: true });
  O.yoel(ctx, { x: 190, y: G, s: 1.0, t, mochila: false });
  K.bocadillo(ctx, 360, 360, 540, ['¿Tú te quedaste', 'a escuchar?'], { size: 30, px: 470 });
  rot(ctx, 'LA PREGUNTA DE LA ABUELA', 186, { size: 29 });
  P.vignette(ctx, W, H, 0.42);
}

// ============================ 22. la regla y lo que le pasa al que no la cumple
function laRegla(ctx, t, lt, d) {
  noche(ctx, { hor: 560, estrellas: 14 });
  P.ground(ctx, W, H, 700, '#332a4a', '#271f3c');
  const apaga = 1 - ease(clamp((lt - 1.6) / 2.0, 0, 1));
  Q.casaVentanaEncendida(ctx, 360, 700, 1.3, apaga);
  ctx.save(); ctx.globalAlpha = 0.8;
  Q.coroRezando(ctx, [84, 646], 706, 0.5, t, 1, { col: '#3b2e66' });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.22);
  M.fichaDato(ctx, 360, 846, 660, [
    'AL QUE SE QUEDA A ESCUCHAR',
    'se le enferma alguien de su casa',
  ], { size: 27 });
  rot(ctx, 'LA REGLA, SEGÚN EL PUEBLO', 186, { size: 28 });
  P.vignette(ctx, W, H, 0.5);
}

// ============================ 23. algo enterrado (73.35 – 76.30)
function algoEnterrado(ctx, t, lt, d) {
  noche(ctx, { hor: 420, estrellas: 10 });
  ctx.save(); ctx.globalAlpha = 0.6;
  O.liceoFachada(ctx, 360, 560, 0.52, { luz: false });
  ctx.restore();
  const k = ease(clamp((lt - 0.5) / 1.3, 0, 1));
  Q.corteEnterrado(ctx, W, H, 560, t, k);
  ctx.save();
  ctx.setLineDash([12, 9]); ctx.lineWidth = 4.5; ctx.strokeStyle = '#ffd84d';
  ctx.beginPath(); ctx.moveTo(30, 566); ctx.lineTo(690, 566); ctx.stroke();
  ctx.restore();
  P.labelChip(ctx, 'EL PATIO DEL LICEO', 360, 520, { size: 24, bg: 'rgba(123,63,228,0.96)' });
  M.fichaDato(ctx, 360, 884, 620, ['Y CUENTAN ALGO MÁS', 'que ahí abajo hay algo enterrado'],
    { size: 27 });
  rotAmarillo(ctx, 'HAY ALGO ENTERRADO', 186);
  P.vignette(ctx, W, H, 0.5);
}

// ============================ 24. la fiebre (76.30 – 79.95)
function laFiebre(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, 640, [[0, '#2a2044'], [1, '#3d3058']]);
  ctx.fillRect(0, 0, W, 640);
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(W, 640); ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath(); A.fs(ctx, '#2a2240', 0);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 700);
  Q.mercedesEnCama(ctx, 380, 790, 1.18, t);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.75;
  O.yoel(ctx, { x: 648, y: 800, s: 0.78, t, mochila: false, flip: true });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.14);
  M.fichaDato(ctx, 360, 898, 600, ['A LAS TRES DE LA MAÑANA', 'Mercedes amanece con fiebre'],
    { size: 28 });
  rot(ctx, 'ESA MISMA NOCHE', 186);
  P.vignette(ctx, W, H, 0.48);
}

// ============================ 25. ¿qué hace Yoel? (79.95 – 81.30)
function queHaceYoel(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 16 });
  O.pisoPatio(ctx, W, H, 700, { col: '#332b4c' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 700);
  O.yoel(ctx, { x: 360, y: G, s: 1.35, t });
  ctx.restore();
  P.labelChip(ctx, '¿QUÉ HACE YOEL?', 360, 420, {
    size: 46, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });
  P.vignette(ctx, W, H, 0.48);
}

// ============================ 26-27. las opciones
function opciones(ctx, t, lt, d, mostrarB) {
  noche(ctx, { hor: 520, estrellas: 16 });
  O.pisoPatio(ctx, W, H, 680, { col: '#332b4c' });
  ctx.save(); ctx.globalAlpha = 0.8;
  O.yoel(ctx, { x: 360, y: 740, s: 1.1, t });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.45;
  O.verjaTubos(ctx, 40, 680, 690, { h: 150, col: '#3d3560' });
  ctx.restore();
  P.labelChip(ctx, '¿QUÉ HACE YOEL?', 360, 300, {
    size: 36, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });
  K.tarjetaOpcion(ctx, 360, 1090, 650, 'A', 'Yoel vuelve y le contesta',
    { badge: '#d4493f', size: 27 });
  if (mostrarB) {
    K.tarjetaOpcion(ctx, 360, 1205, 650, 'B', 'Yoel busca qué hay enterrado',
      { badge: '#2d58a8', size: 26 });
  }
  P.vignette(ctx, W, H, 0.44);
}
function opcionA(ctx, t, lt, d) { opciones(ctx, t, lt, d, false); }
function opcionB(ctx, t, lt, d) { opciones(ctx, t, lt, d, true); }

// ============================ 28. llamadas finales (89.40 – final)
function filaLlamada(ctx, x, y, w, icono, titulo, sub, k) {
  if (k <= 0.01) return;
  ctx.save(); ctx.globalAlpha = k;
  ctx.translate(0, (1 - k) * 22);
  ctx.beginPath(); A.rr(ctx, x - w / 2, y - 52, w, 104, 22);
  A.fs(ctx, 'rgba(20,12,40,0.93)', 4);
  ctx.save();
  ctx.translate(x - w / 2 + 58, y);
  if (icono === 'bocadillo') {
    ctx.beginPath(); A.rr(ctx, -26, -22, 52, 40, 12); A.fs(ctx, '#ffd84d', 4);
    ctx.beginPath(); ctx.moveTo(-8, 18); ctx.lineTo(2, 30); ctx.lineTo(8, 18); ctx.closePath();
    A.fs(ctx, '#ffd84d', 0);
  } else if (icono === 'flecha') {
    ctx.strokeStyle = '#6ee7a0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24, 6); ctx.lineTo(24, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, -10); ctx.lineTo(6, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, -10); ctx.lineTo(14, 6); ctx.stroke();
  } else {
    ctx.strokeStyle = '#8fd0e8'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 20); ctx.stroke();
  }
  ctx.restore();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '700 33px Poppins'; ctx.fillStyle = '#ffffff';
  ctx.fillText(titulo, x - w / 2 + 104, y - 16);
  ctx.font = '700 24px Poppins'; ctx.fillStyle = 'rgba(214,202,240,0.95)';
  ctx.fillText(sub, x - w / 2 + 104, y + 20);
  ctx.textAlign = 'center';
  ctx.restore();
}

function llamadas(ctx, t, lt, d) {
  noche(ctx, { hor: 500, estrellas: 16 });
  O.pisoPatio(ctx, W, H, 660);
  ctx.save(); ctx.globalAlpha = 0.5;
  O.liceoFachada(ctx, 360, 660, 0.9, { luz: false });
  ctx.restore();
  ctx.fillStyle = 'rgba(14,8,28,0.80)'; ctx.fillRect(0, 0, W, H);

  P.labelChip(ctx, 'EL ESPÍRITU DE OVIEDO · PARTE 2', 360, 160, {
    size: 26, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });

  filaLlamada(ctx, 360, 300, 620, 'bocadillo', 'COMENTA A o B',
    'tu voto decide lo que pasa mañana', ease(clamp((lt - 0.2) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 430, 620, 'flecha', 'MÁNDASELO',
    'a quien cuida una abuela', ease(clamp((lt - 1.4) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 560, 620, 'mas', 'SÍGUEME',
    'para más leyendas', ease(clamp((lt - 2.6) / 0.5, 0, 1)));

  K.tarjetaOpcion(ctx, 360, 1090, 650, 'A', 'Yoel vuelve y le contesta',
    { badge: '#d4493f', size: 27 });
  K.tarjetaOpcion(ctx, 360, 1205, 650, 'B', 'Yoel busca qué hay enterrado',
    { badge: '#2d58a8', size: 26 });
  P.vignette(ctx, W, H, 0.42);
}

const SHOTS = [
  { a:  0.00, b:  4.80, f: patioVacioPeroSeOye, chip: null },
  { a:  4.80, b:  7.55, f: yoelQuieto,          chip: null },
  { a:  7.55, b: 10.00, f: unaVozDijo,          chip: null },
  { a: 10.00, b: 14.25, f: preguntaUno,         chip: null },
  { a: 14.25, b: 16.75, f: preguntaDos,         chip: null },
  { a: 16.75, b: 20.95, f: quienEsYoel,         chip: 'LEYENDA' },
  { a: 20.95, b: 24.85, f: ganoLaA,             chip: null },
  { a: 24.85, b: 28.05, f: elRezo,              chip: 'LEYENDA' },
  { a: 28.05, b: 31.80, f: elNombre,            chip: 'LEYENDA' },
  { a: 31.80, b: 33.75, f: esSuAbuela,          chip: null },
  { a: 33.75, b: 35.50, f: saleCorriendo,       chip: null },
  { a: 35.50, b: 38.10, f: laCocina,            chip: null },
  { a: 38.10, b: 40.60, f: lePregunta,          chip: null },
  { a: 40.60, b: 45.62, f: laFecha,             chip: 'DATO REAL' },
  { a: 45.62, b: 48.40, f: laLey,               chip: 'DATO REAL' },
  { a: 48.40, b: 50.86, f: oviedoMunicipio,     chip: 'DATO REAL' },
  { a: 50.86, b: 54.90, f: nueveAnos,           chip: 'DATO REAL' },
  { a: 54.90, b: 58.90, f: milQuinientos,       chip: 'DATO REAL' },
  { a: 58.90, b: 62.20, f: porQueLaConocen,     chip: null },
  { a: 62.20, b: 66.20, f: yoEstabaAhi,         chip: null },
  { a: 66.20, b: 68.65, f: teQuedaste,          chip: null },
  { a: 68.65, b: 73.35, f: laRegla,             chip: 'LEYENDA' },
  { a: 73.35, b: 76.30, f: algoEnterrado,       chip: 'LEYENDA' },
  { a: 76.30, b: 79.95, f: laFiebre,            chip: null },
  { a: 79.95, b: 81.30, f: queHaceYoel,         chip: null },
  { a: 81.30, b: 85.30, f: opcionA,             chip: null },
  { a: 85.30, b: 89.40, f: opcionB,             chip: null },
  { a: 89.40, b: 199.0, f: llamadas,            chip: null },
];

module.exports = { SHOTS, W, H };
