'use strict';
// Planos del dato curioso del 31/12/2026: la fosa común del ciclón San Zenón
// bajo el parque Eugenio María de Hostos, Zona Colonial de Santo Domingo.
// Espacio de diseño 720x1280; línea de suelo sobre el 62% (y=794).
const A = require('./art.js');
const P = require('./props.js');
const K = require('./props_colonial.js');
const U = require('./props_tuneles.js');
const S = require('./props_hostos.js');
const { rr, fs, ell, OUT } = A;
const { T } = S;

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

// el parque de hoy, de día
function fondoParque(ctx, t, opt = {}) {
  S.cieloParque(ctx, W, H);
  P.cloud(ctx, 150 + Math.sin(t * 0.16) * 18, 180, 1.05, 'rgba(255,255,255,0.8)');
  P.cloud(ctx, 560 + Math.cos(t * 0.13) * 16, 250, 0.8, 'rgba(255,255,255,0.6)');
  // la Zona Colonial detrás
  K.casaColonial(ctx, 80, G - 6, 0.62, { col: '#b9a07c', win: '#6d5b7e' });
  U.catedral(ctx, 268, G - 6, 0.58, { col: '#c9b08a', techo: '#9c7f63', win: '#5d4a6e' });
  K.casaColonial(ctx, 470, G - 6, 0.58, { col: '#c3a88a', win: '#6d5b7e' });
  K.casaColonial(ctx, 644, G - 6, 0.54, { col: '#b09878', win: '#6d5b7e' });
  S.cesped(ctx, W, H, G, {});
  if (opt.losetas !== false) S.losetas(ctx, W, H, G + 118);
  S.arbolFrondoso(ctx, 70, G + 24, 0.92, {});
  S.arbolFrondoso(ctx, 662, G + 36, 1.0, {});
}

// --------------------------------------------------------------- planos
// 1 · 0.00-3.40 · el gancho: un parque corriente, gente sentada
function p1(ctx, t, lt) {
  fondoParque(ctx, t);
  S.bancoParque(ctx, 300, G + 122, 1.18, {});
  A.person(ctx, { x: 250, y: G + 122, s: 0.56, shirt: '#e4d26a', pants: '#44507a', mood: 'calm', t });
  A.person(ctx, { x: 356, y: G + 122, s: 0.54, shirt: '#cf7a5e', pants: '#3b4a6b', hairStyle: 'long', mood: 'smile', t: t + 1 });
  S.bancoParque(ctx, 596, G + 70, 0.86, { col: '#2f6f8a' });
  if (lt > 0.5) titulo(ctx, 'UN PARQUE', 'DE SANTO DOMINGO', 250, 56);
  P.vignette(ctx, W, H, 0.3);
}

// 2 · 3.40-6.20 · lo que hay debajo: el suelo se vuelve transparente
function p2(ctx, t, lt) {
  fondoParque(ctx, t, { losetas: false });
  S.bancoParque(ctx, 300, G + 70, 1.0, {});
  // ventana al subsuelo que se abre
  const k = Math.min(1, lt / 1.1);
  ctx.save();
  ctx.beginPath(); rr(ctx, 54, G + 96, 612, 300 * k, 18); ctx.clip();
  S.corteTierra(ctx, W, G + 96 + 300 * k, G + 96, { capas: 2 });
  if (k > 0.5) S.filaBultos(ctx, 150, G + 290, 4, 0.78, {});
  ctx.restore();
  ctx.beginPath(); rr(ctx, 54, G + 96, 612, 300 * k, 18);
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  if (lt > 1.0) titulo(ctx, 'HAY UNA', 'FOSA COMÚN', 240, 62);
  P.vignette(ctx, W, H, 0.34);
}

// 3 · 6.20-9.20 · más de dos mil muertos dentro
function p3(ctx, t, lt) {
  S.cieloSepia(ctx, W, H);
  S.cantoCesped(ctx, W, 300, 52, {});
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 352, W, H - 352); ctx.clip();
  S.corteTierra(ctx, W, H, 352, { capas: 4 });
  for (let f = 0; f < 4; f++) {
    S.filaBultos(ctx, 60 - (f % 2) * 60, 470 + f * 118, 6, 0.86 - f * 0.04, {});
  }
  ctx.restore();
  P.fog(ctx, W, H, t, 0.1);
  P.bigNumber(ctx, '+2.000', W / 2, 232, 112, '#ffd84d');
  if (lt > 0.8) titulo(ctx, 'MUERTOS DENTRO', null, 330, 46);
  P.vignette(ctx, W, H, 0.4);
}

// 4 · 9.20-13.30 · el parque tiene nombre: Eugenio María de Hostos
function p4(ctx, t, lt) {
  fondoParque(ctx, t);
  S.bancoParque(ctx, 520, G + 110, 1.0, {});
  S.placaParque(ctx, 330, G + 128, 1.0, ['PARQUE EUGENIO', 'MARÍA DE HOSTOS'], { size: 30 });
  if (lt > 1.4) P.labelChip(ctx, 'ZONA COLONIAL · SANTO DOMINGO', 360, 236, { size: 27, bg: 'rgba(123,63,228,0.96)' });
  if (lt > 2.6) P.labelChip(ctx, 'AQUÍ ESTÁ LA FOSA', 360, 318, { size: 29, bg: 'rgba(212,73,63,0.96)' });
  P.vignette(ctx, W, H, 0.3);
}

// 5 · 13.30-15.90 · antes se llamaba plaza Colombina
function p5(ctx, t, lt) {
  S.cieloSepia(ctx, W, H);
  P.cloud(ctx, 180, 200, 0.9, 'rgba(255,245,225,0.28)');
  K.adoquines(ctx, W, H, G);
  K.casaColonial(ctx, 110, G, 0.7, { col: '#6b5a74', win: '#3a2f52' });
  K.casaColonial(ctx, 612, G, 0.66, { col: '#5f5069', win: '#3a2f52' });
  S.arbolFrondoso(ctx, 360, G + 6, 0.78, { col: '#5f7a52', col2: '#44603c', tronco: '#5b4433' });
  S.silueta(ctx, 236, G + 20, 0.72, { sombrero: true });
  S.silueta(ctx, 486, G + 26, 0.68, {});
  // el rótulo viejo
  const k = Math.min(1, lt / 0.7);
  S.placaParque(ctx, 360, 300, 1.0, ['ANTES: PLAZA COLOMBINA'], { size: 30, bg: '#b9a788' });
  if (lt > 1.1) P.labelChip(ctx, 'EL MISMO SITIO, OTRO NOMBRE', 360, 392, { size: 26, bg: 'rgba(28,16,48,0.9)' });
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.42);
}

// 6 · 15.90-18.80 · el ciclón San Zenón entra en la ciudad
function p6(ctx, t, lt) {
  S.cieloCiclon(ctx, W, H);
  S.espiralCiclon(ctx, 360, 392, 1.25, t, {});
  P.ground(ctx, W, H, G, '#4a3b55', '#2e2440');
  K.casaColonial(ctx, 120, G, 0.64, { col: '#3b2f52', win: '#241c3e' });
  S.casaRota(ctx, 470, G, 0.9, t, { tilt: 0.13 });
  S.palmaDoblada(ctx, 648, G, 1.05, t, { dob: 0.62 });
  S.palmaDoblada(ctx, 258, G + 10, 0.8, t, { dob: 0.5 });
  P.rain(ctx, W, H, t, 90);
  S.viento(ctx, W, H, t, 16, {});
  P.dateCard(ctx, 360, 232, [{ t: '3 DE SEPTIEMBRE', size: 40 }, { t: 'DE 1930', size: 44, col: '#ffd84d' }], 440);
  if (lt > 1.2) titulo(ctx, 'CICLÓN SAN ZENÓN', null, 610, 52);
  P.vignette(ctx, W, H, 0.45);
}

// 7 · 18.80-21.60 · arrasó la ciudad
function p7(ctx, t, lt) {
  S.cieloCiclon(ctx, W, H);
  P.ground(ctx, W, H, G, '#4a3b55', '#2e2440');
  K.casaColonial(ctx, 118, G, 0.66, { col: '#4a3b66', win: '#241c3e' });
  P.crack(ctx, 118, G - 130, 0.9, 5);
  S.casaRota(ctx, 370, G, 1.0, t, { tilt: -0.14, col: '#7d5636' });
  S.casaRota(ctx, 614, G, 0.8, t + 0.7, { tilt: 0.22 });
  P.debris(ctx, 240, G + 24, 1.0, t);
  P.debris(ctx, 500, G + 46, 0.88, t + 1);
  S.palmaDoblada(ctx, 672, G, 0.95, t, { dob: 0.75 });
  P.rain(ctx, W, H, t, 80);
  S.viento(ctx, W, H, t, 18, {});
  titulo(ctx, 'ARRASÓ', 'LA CIUDAD', 250, 60);
  P.vignette(ctx, W, H, 0.45);
}

// 8 · 21.60-26.60 · setenta mil habitantes, casi el 3%
function p8(ctx, t, lt) {
  K.nocheInterior(ctx, W, H);
  P.fog(ctx, W, H, t, 0.07);
  const k = lt < 1.6 ? 0 : Math.min(0.0286, (lt - 1.6) * 0.02);
  S.rejillaPersonas(ctx, 130, 318, 14, 9, 35, k, {});
  P.labelChip(ctx, 'SANTO DOMINGO, 1930', 360, 240, { size: 28, bg: 'rgba(123,63,228,0.96)' });
  P.bigNumber(ctx, '70.000', 360, 740, 78, '#ffffff');
  P.labelChip(ctx, 'HABITANTES', 360, 800, { size: 26, bg: 'rgba(28,16,48,0.9)' });
  if (lt > 2.9) P.labelChip(ctx, 'MURIÓ CASI EL 3%', 360, 876, { size: 32, bg: 'rgba(212,73,63,0.97)' });
  P.vignette(ctx, W, H, 0.4);
}

// 9 · 26.60-29.40 · no había dónde enterrar a tantos
function p9(ctx, t, lt) {
  S.cieloSepia(ctx, W, H);
  K.adoquines(ctx, W, H, G);
  K.casaColonial(ctx, 96, G, 0.62, { col: '#5f5069', win: '#3a2f52' });
  K.casaColonial(ctx, 626, G, 0.58, { col: '#574a63', win: '#3a2f52' });
  S.multitud(ctx, [196, 262, 330, 452, 520], G + 4, 0.76, { col: 'rgba(28,16,48,0.6)' });
  S.carreta(ctx, 400, G + 86, 1.0, t, { rueda: t * 0.4 });
  S.bultoEnvuelto(ctx, 400, G + 36, 0.72, {});
  P.fog(ctx, W, H, t, 0.1);
  titulo(ctx, 'NO HABÍA DÓNDE', 'ENTERRAR A TANTOS', 250, 48);
  P.vignette(ctx, W, H, 0.44);
}

// 10 · 29.40-32.00 · la fosa abierta en la plaza
function p10(ctx, t, lt) {
  S.cieloSepia(ctx, W, H);
  K.adoquines(ctx, W, H, 560);
  S.multitud(ctx, [120, 184, 560, 626], 566, 0.6, { col: 'rgba(28,16,48,0.55)' });
  // el hoyo abierto en mitad de la plaza
  ctx.save();
  ctx.beginPath(); rr(ctx, 80, 610, 560, 330, 20); ctx.clip();
  S.corteTierra(ctx, W, 940, 610, { capas: 2 });
  S.filaBultos(ctx, 150, 760, 4, 0.8, {});
  S.filaBultos(ctx, 110, 882, 5, 0.76, {});
  ctx.restore();
  ctx.beginPath(); rr(ctx, 80, 610, 560, 330, 20);
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  P.fog(ctx, W, H, t, 0.1);
  if (lt > 0.5) titulo(ctx, 'FOSA COMÚN', 'EN LA PLAZA', 300, 54);
  P.vignette(ctx, W, H, 0.42);
}

// 11 · 32.00-35.00 · después llegó una epidemia de tétanos
function p11(ctx, t, lt) {
  K.nocheInterior(ctx, W, H);
  S.cruzSalud(ctx, 360, 268, 1.25, {});
  K.lampara(ctx, 170, 120, 0.9, t, 1);
  P.ground(ctx, W, H, G, '#3b3057', '#2a2144');
  S.catre(ctx, 300, G + 60, 1.05, {});
  S.catre(ctx, 586, G + 20, 0.78, {});
  S.silueta(ctx, 150, G + 70, 0.8, { col: 'rgba(236,226,207,0.5)' });
  P.fog(ctx, W, H, t, 0.09);
  if (lt > 0.4) titulo(ctx, 'DESPUÉS: EPIDEMIA', 'DE TÉTANOS', 404, 48);
  P.vignette(ctx, W, H, 0.42);
}

// 12 · 35.00-37.80 · cómo se sabe
function p12(ctx, t, lt) {
  K.nocheInterior(ctx, W, H);
  P.fog(ctx, W, H, t, 0.08);
  P.newspaper(ctx, 232, 470, 1.0, -0.07, 'DIARIO LIBRE', 'LA FOSA');
  P.newspaper(ctx, 496, 500, 0.94, 0.08, 'ACENTO', 'SAN ZENÓN');
  P.labelChip(ctx, 'ESTÁ DOCUMENTADO', 360, 248, { size: 31, bg: 'rgba(123,63,228,0.96)' });
  if (lt > 1.2) P.labelChip(ctx, 'PRENSA DOMINICANA', 360, 714, { size: 26, bg: 'rgba(28,16,48,0.9)' });
  P.vignette(ctx, W, H, 0.4);
}

// 13 · 37.80-39.95 · hoy hay bancos encima
function p13(ctx, t, lt) {
  fondoParque(ctx, t);
  S.bancoParque(ctx, 330, G + 150, 1.35, {});
  A.person(ctx, { x: 540, y: G + 120, s: 0.5, shirt: '#6fb0c9', pants: '#3b4a6b', mood: 'calm', t });
  titulo(ctx, 'HOY HAY', 'BANCOS ENCIMA', 250, 58);
  P.vignette(ctx, W, H, 0.3);
}

// 14 · 39.95-42.60 · ¿tú lo sabías? comenta
function p14(ctx, t, lt) {
  fondoParque(ctx, t, { losetas: false });
  S.losetas(ctx, W, H, G + 150);
  S.bancoParque(ctx, 330, G + 148, 1.2, {});
  K.bocadillo(ctx, 360, 300, 560, ['¿TÚ SABÍAS', 'LO QUE HAY DEBAJO', 'DEL PARQUE HOSTOS?'], { size: 34 });
  if (lt > 1.1) P.labelChip(ctx, 'DÍMELO EN COMENTARIOS', 360, 470, { size: 29, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.3);
}

// 15 · 42.60-fin · mándaselo y sígueme
function p15(ctx, t, lt) {
  fondoParque(ctx, t);
  S.bancoParque(ctx, 196, G + 146, 1.12, {});
  S.placaParque(ctx, 520, G + 120, 0.8, ['PARQUE HOSTOS'], { size: 28 });
  A.person(ctx, { x: 370, y: G + 152, s: 0.58, shirt: '#e4d26a', pants: '#44507a', mood: 'smile', pose: 'walk', t });
  titulo(ctx, 'MÁNDASELO A ALGUIEN', 'DE LA ZONA COLONIAL', 250, 44);
  if (lt > 1.0) P.labelChip(ctx, 'SÍGUEME PARA MÁS DATOS REALES', 360, 372, { size: 28, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.3);
}

const SHOTS = [
  { a: 0.00, b: 3.40, f: p1 },
  { a: 3.40, b: 6.20, f: p2 },
  { a: 6.20, b: 9.20, f: p3 },
  { a: 9.20, b: 13.30, f: p4 },
  { a: 13.30, b: 15.90, f: p5 },
  { a: 15.90, b: 18.80, f: p6 },
  { a: 18.80, b: 21.60, f: p7 },
  { a: 21.60, b: 26.60, f: p8 },
  { a: 26.60, b: 29.40, f: p9 },
  { a: 29.40, b: 32.00, f: p10 },
  { a: 32.00, b: 35.00, f: p11 },
  { a: 35.00, b: 37.80, f: p12 },
  { a: 37.80, b: 39.95, f: p13 },
  { a: 39.95, b: 42.60, f: p14 },
  { a: 42.60, b: 99, f: p15 },
];

module.exports = { SHOTS, W, H, G };
