'use strict';
// Especial de fin de año 31/12/2026: el año nuevo tarda 26 horas en dar la
// vuelta al planeta. De Kiribati (UTC+14) a Baker y Howland (UTC-12).
// Espacio de diseño 720x1280; línea de suelo sobre el 62% (y=794).
const A = require('./art.js');
const P = require('./props.js');
const K = require('./props_colonial.js');
const U = require('./props_tuneles.js');
const N = require('./props_anonuevo.js');
const { rr, fs, ell, OUT } = A;
const { T } = N;

const W = 720, H = 1280;
const G = 794;

function titulo(ctx, l1, l2, y, size) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const sz = size || 54;
  [l1, l2].forEach((l, i) => {
    if (!l) return;
    ctx.font = `700 ${sz}px Poppins`;
    ctx.lineWidth = sz * 0.26; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
    ctx.strokeText(l, W / 2, y + i * sz * 1.12);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(l, W / 2, y + i * sz * 1.12);
  });
}

function fondoNoche(ctx, t, n) {
  N.cieloFiesta(ctx, W, H);
  N.estrellas(ctx, W, 820, t, n || 56);
}

// islote en mitad del océano
function fondoOceano(ctx, t, opt = {}) {
  if (opt.amanecer) N.cieloAmanecer(ctx, W, H); else fondoNoche(ctx, t);
  N.marPlano(ctx, W, H, opt.y || G, t, {});
}

// ---------------------------------------------------------------- planos
// 1 · 0.00-3.28 · el gancho
function p1(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.globo(ctx, 360, 560, 215, t, { noche: 1 });
  N.fuegos(ctx, W, H, t, 3, { r: 86 });
  if (lt > 0.6) titulo(ctx, 'EL AÑO NUEVO', 'NO LLEGA A LA VEZ', 210, 54);
  P.vignette(ctx, W, H, 0.38);
}

// 2 · 3.28-6.72 · veintiséis horas
function p2(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.globo(ctx, 360, 580, 190, t, { noche: 1 });
  // flecha que da la vuelta al globo
  ctx.save();
  ctx.strokeStyle = T.oro; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.setLineDash([20, 14]); ctx.lineDashOffset = -t * 42;
  ctx.beginPath(); ctx.ellipse(360, 580, 248, 112, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  P.bigNumber(ctx, '26 HORAS', 360, 250, 78, T.oro);
  if (lt > 1.1) P.labelChip(ctx, 'EN DAR LA VUELTA AL PLANETA', 360, 330, { size: 27, bg: 'rgba(28,16,48,0.92)' });
  P.vignette(ctx, W, H, 0.38);
}

// 3 · 6.72-11.04 · empieza en Kiribati
function p3(ctx, t, lt) {
  fondoOceano(ctx, t, { y: 700 });
  N.atolon(ctx, 360, 880, 230, 92, {});
  N.palmaCorta(ctx, 268, 836, 1.0, t, {});
  N.palmaCorta(ctx, 452, 844, 0.82, t + 1.4, {});
  P.labelChip(ctx, 'KIRIBATI', 360, 250, { size: 40, bg: 'rgba(123,63,228,0.96)' });
  if (lt > 1.3) P.labelChip(ctx, 'ISLAS EN MITAD DEL PACÍFICO', 360, 330, { size: 27, bg: 'rgba(28,16,48,0.9)' });
  P.vignette(ctx, W, H, 0.34);
}

// 4 · 11.04-14.60 · catorce horas por delante de Londres
function p4(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.relojGrande(ctx, 206, 420, 124, 10, 0, {});
  N.relojGrande(ctx, 514, 420, 124, 0, 0, {});
  N.husoChip(ctx, 'LONDRES · UTC+0', 206, 586, 'rgba(58,70,120,0.96)');
  N.husoChip(ctx, 'ISLAS DE LA LÍNEA', 514, 586, 'rgba(123,63,228,0.96)');
  P.labelChip(ctx, 'UTC+14', 514, 646, { size: 30, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  if (lt > 1.0) titulo(ctx, '14 HORAS', 'POR DELANTE', 706, 52);
  P.vignette(ctx, W, H, 0.34);
}

// 5 · 14.60-18.40 · las primeras tierras del planeta
function p5(ctx, t, lt) {
  fondoOceano(ctx, t, { y: 700 });
  N.atolon(ctx, 360, 880, 230, 92, {});
  N.palmaCorta(ctx, 268, 836, 1.0, t, {});
  N.fuegos(ctx, W, H, t, 5, { r: 108 });
  N.confeti(ctx, W, 760, t, 22);
  titulo(ctx, 'LAS PRIMERAS TIERRAS', 'DEL PLANETA', 250, 46);
  if (lt > 1.6) P.labelChip(ctx, 'AQUÍ EMPIEZA EL AÑO', 360, 380, { size: 29, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.34);
}

// 6 · 18.40-22.60 · en Santo Domingo son las seis de la mañana
function p6(ctx, t, lt) {
  N.cieloAmanecer(ctx, W, H);
  P.sun(ctx, 560, 470, 52, '#ffd07a');
  K.casaColonial(ctx, 110, G, 0.66, { col: '#8a6f84', win: '#4e3d63' });
  U.catedral(ctx, 310, G, 0.6, { col: '#9c7f8e', techo: '#7a5f70', win: '#4e3d63' });
  K.casaColonial(ctx, 520, G, 0.6, { col: '#94788a', win: '#4e3d63' });
  K.adoquines(ctx, W, H, G);
  N.relojGrande(ctx, 360, 330, 108, 6, 0, {});
  P.labelChip(ctx, 'SANTO DOMINGO · 31 DE DICIEMBRE', 360, 490, { size: 26, bg: 'rgba(28,16,48,0.92)' });
  if (lt > 1.4) P.labelChip(ctx, 'SON LAS 6 DE LA MAÑANA', 360, 556, { size: 29, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.34);
}

// 7 · 22.60-26.96 · les quedan dieciocho horas
function p7(ctx, t, lt) {
  N.cieloAmanecer(ctx, W, H);
  K.adoquines(ctx, W, H, G);
  K.casaColonial(ctx, 140, G, 0.6, { col: '#8a6f84', win: '#4e3d63' });
  K.casaColonial(ctx, 580, G, 0.58, { col: '#94788a', win: '#4e3d63' });
  A.person(ctx, { x: 360, y: G + 112, s: 1.15, shirt: '#2f6f8a', pants: '#3b4a6b', mood: 'smile', t });
  N.flechaHoras(ctx, 150, 360, 580, 360, '18 HORAS DE AÑO VIEJO', { alto: 120, size: 28 });
  if (lt > 1.8) titulo(ctx, 'TODAVÍA LES QUEDAN', null, 492, 44);
  P.vignette(ctx, W, H, 0.34);
}

// 8 · 26.96-29.40 · medianoche en Santo Domingo
function p8(ctx, t, lt) {
  fondoNoche(ctx, t);
  K.casaColonial(ctx, 110, G, 0.66, { col: '#3b2d63', win: '#211845' });
  U.catedral(ctx, 320, G, 0.62, { col: '#43356d', techo: '#5a4489', win: '#2b2049' });
  K.casaColonial(ctx, 548, G, 0.6, { col: '#3b2d63', win: '#211845' });
  K.adoquines(ctx, W, H, G);
  N.fuegos(ctx, W, H, t, 6, { r: 120 });
  N.relojGrande(ctx, 360, 300, 100, 12, 0, {});
  titulo(ctx, 'MEDIANOCHE', 'EN SANTO DOMINGO', 458, 48);
  P.vignette(ctx, W, H, 0.36);
}

// 9 · 29.40-32.08 · y sigue ocho horas más
function p9(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.mapaMundi(ctx, 360, 470, 620, 330, {});
  N.marca(ctx, 230, 470, 1.0, '#58d2e0', t);
  N.flechaHoras(ctx, 230, 440, 110, 440, '8 HORAS MÁS', { alto: 110, size: 28 });
  if (lt > 1.0) titulo(ctx, 'LA COSA SIGUE', null, 714, 50);
  P.vignette(ctx, W, H, 0.34);
}

// 10 · 32.08-36.24 · Niue y Samoa Americana
function p10(ctx, t, lt) {
  fondoOceano(ctx, t, { y: 720 });
  N.islote(ctx, 212, 880, 0.9, { t });
  N.islote(ctx, 520, 910, 0.78, { t: t + 1.1 });
  N.fuegos(ctx, W, H, t, 3, { r: 76 });
  P.labelChip(ctx, 'NIUE', 212, 736, { size: 27, bg: 'rgba(123,63,228,0.96)' });
  P.labelChip(ctx, 'SAMOA AMERICANA', 520, 766, { size: 25, bg: 'rgba(123,63,228,0.96)' });
  titulo(ctx, 'LOS ÚLTIMOS SITIOS', 'HABITADOS', 250, 48);
  P.vignette(ctx, W, H, 0.34);
}

// 11 · 36.24-39.80 · Baker y Howland
function p11(ctx, t, lt) {
  fondoOceano(ctx, t, { y: 740 });
  N.islote(ctx, 250, 900, 0.72, { palmas: false });
  N.islote(ctx, 494, 924, 0.62, { palmas: false });
  P.labelChip(ctx, 'BAKER', 250, 836, { size: 26, bg: 'rgba(212,73,63,0.96)' });
  P.labelChip(ctx, 'HOWLAND', 494, 862, { size: 26, bg: 'rgba(212,73,63,0.96)' });
  titulo(ctx, 'LOS ÚLTIMOS', 'DE TODOS', 250, 54);
  if (lt > 1.8) P.labelChip(ctx, 'ESTADOS UNIDOS · UTC-12', 360, 390, { size: 26, bg: 'rgba(28,16,48,0.92)' });
  P.vignette(ctx, W, H, 0.36);
}

// 12 · 39.80-43.44 · donde no vive nadie
function p12(ctx, t, lt) {
  fondoOceano(ctx, t, { y: 740 });
  N.islote(ctx, 360, 906, 0.95, { palmas: false });
  N.fuegos(ctx, W, H, t, 1, { r: 60 });
  titulo(ctx, 'AHÍ NO VIVE', 'NADIE', 250, 60);
  if (lt > 1.4) P.labelChip(ctx, 'EL AÑO TERMINA SIN TESTIGOS', 360, 404, { size: 27, bg: 'rgba(28,16,48,0.92)' });
  P.vignette(ctx, W, H, 0.42);
}

// 13 · 43.44-47.00 · la línea de cambio de fecha
function p13(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.mapaMundi(ctx, 360, 500, 620, 360, {});
  N.lineaFecha(ctx, 360, 500, 620, 360, Math.min(1, lt / 1.4), {});
  P.labelChip(ctx, 'LÍNEA DE CAMBIO DE FECHA', 360, 250, { size: 28, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  if (lt > 1.8) titulo(ctx, 'HACE ZIGZAG', null, 744, 50);
  P.vignette(ctx, W, H, 0.34);
}

// 14 · 47.00-49.04 · cada país elige su lado
function p14(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.mapaMundi(ctx, 360, 500, 620, 360, {});
  N.lineaFecha(ctx, 360, 500, 620, 360, 1, {});
  titulo(ctx, 'CADA PAÍS ELIGE', 'DE QUÉ LADO SE PONE', 244, 44);
  P.vignette(ctx, W, H, 0.34);
}

// 15 · 49.04-53.16 · Kiribati la movió en 1995
function p15(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.mapaMundi(ctx, 360, 500, 620, 360, {});
  const k = Math.min(1, lt / 1.6);
  ctx.save(); ctx.globalAlpha = 0.3;
  N.lineaFecha(ctx, 360, 500, 620, 360, 1, { col: '#8a8ab0' });
  ctx.restore();
  ctx.save(); ctx.translate(k * 52, 0);
  N.lineaFecha(ctx, 360, 500, 620, 360, 1, {});
  ctx.restore();
  N.marca(ctx, 300, 512, 1.0, '#58d2e0', t);
  P.labelChip(ctx, 'KIRIBATI, 1995', 360, 250, { size: 32, bg: 'rgba(123,63,228,0.96)' });
  if (lt > 1.9) P.labelChip(ctx, 'MOVIÓ LA LÍNEA PARA SER EL PRIMERO', 360, 740, { size: 25, bg: 'rgba(28,16,48,0.92)' });
  P.vignette(ctx, W, H, 0.34);
}

// 16 · 53.16-56.80 · Samoa, 2011
function p16(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.hojaCalendario(ctx, 230, 470, 1.0, '29', 'DICIEMBRE', {});
  N.hojaCalendario(ctx, 490, 470, 1.0, '31', 'DICIEMBRE', {});
  P.labelChip(ctx, 'SAMOA, 2011', 360, 250, { size: 32, bg: 'rgba(123,63,228,0.96)' });
  if (lt > 1.2) titulo(ctx, 'SE SALTÓ EL 30', 'DE DICIEMBRE', 650, 50);
  P.vignette(ctx, W, H, 0.34);
}

// 17 · 56.80-60.24 · ese día allí no existió
function p17(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.hojaCalendario(ctx, 360, 470, 1.35, '30', 'DICIEMBRE', { tachado: lt > 0.7 });
  titulo(ctx, 'ESE DÍA ALLÍ', 'NO EXISTIÓ', 250, 54);
  if (lt > 1.8) P.labelChip(ctx, 'CRUZARON LA LÍNEA', 360, 714, { size: 28, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.38);
}

// 18 · 60.24-62.16 · ¿con quién brindas?
function p18(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.fuegos(ctx, W, H, t, 5, { r: 110 });
  N.copa(ctx, 288, 640, 1.5, -0.2, {});
  N.copa(ctx, 440, 640, 1.5, 0.2, {});
  N.confeti(ctx, W, 820, t, 30);
  titulo(ctx, '¿CON QUIÉN', 'VAS A BRINDAR?', 250, 54);
  P.vignette(ctx, W, H, 0.36);
}

// 19 · 62.16-63.60 · comenta
function p19(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.fuegos(ctx, W, H, t, 4, { r: 100 });
  N.copa(ctx, 288, 660, 1.4, -0.2, {});
  N.copa(ctx, 440, 660, 1.4, 0.2, {});
  P.labelChip(ctx, 'DÍMELO EN COMENTARIOS', 360, 330, { size: 32, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.36);
}

// 20 · 63.60-65.52 · mándaselo al que está lejos
function p20(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.globo(ctx, 360, 560, 190, t, { noche: 1 });
  N.marca(ctx, 266, 556, 1.0, '#58d2e0', t);
  N.marca(ctx, 492, 520, 1.0, T.rosa, t + 0.6);
  ctx.save();
  ctx.strokeStyle = T.oro; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 30;
  ctx.beginPath(); ctx.moveTo(266, 556); ctx.quadraticCurveTo(380, 430, 492, 520); ctx.stroke();
  ctx.restore();
  titulo(ctx, 'MÁNDASELO', 'AL QUE ESTÁ LEJOS', 232, 48);
  P.vignette(ctx, W, H, 0.36);
}

// 21 · 65.52-fin · sígueme y feliz año
function p21(ctx, t, lt) {
  fondoNoche(ctx, t);
  N.fuegos(ctx, W, H, t, 7, { r: 130 });
  N.confeti(ctx, W, H, t, 46);
  P.bigNumber(ctx, '2027', 360, 560, 150, T.oro);
  titulo(ctx, 'FELIZ AÑO', null, 380, 60);
  if (lt > 0.7) P.labelChip(ctx, 'SÍGUEME PARA MÁS DATOS REALES', 360, 700, { size: 27, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.34);
}

const SHOTS = [
  { a: 0.00, b: 3.28, f: p1 },
  { a: 3.28, b: 6.72, f: p2 },
  { a: 6.72, b: 11.04, f: p3 },
  { a: 11.04, b: 14.60, f: p4 },
  { a: 14.60, b: 18.40, f: p5 },
  { a: 18.40, b: 22.60, f: p6 },
  { a: 22.60, b: 26.96, f: p7 },
  { a: 26.96, b: 29.40, f: p8 },
  { a: 29.40, b: 32.08, f: p9 },
  { a: 32.08, b: 36.24, f: p10 },
  { a: 36.24, b: 39.80, f: p11 },
  { a: 39.80, b: 43.44, f: p12 },
  { a: 43.44, b: 47.00, f: p13 },
  { a: 47.00, b: 49.04, f: p14 },
  { a: 49.04, b: 53.16, f: p15 },
  { a: 53.16, b: 56.80, f: p16 },
  { a: 56.80, b: 60.24, f: p17 },
  { a: 60.24, b: 62.16, f: p18 },
  { a: 62.16, b: 63.60, f: p19 },
  { a: 63.60, b: 65.52, f: p20 },
  { a: 65.52, b: 99, f: p21 },
];

module.exports = { SHOTS, W, H, G };
