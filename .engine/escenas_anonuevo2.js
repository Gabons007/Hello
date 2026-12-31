'use strict';
// Especial de fin de año 2026-2027, versión larga y explicada:
// por qué existen los husos horarios, por qué hizo falta la línea
// internacional de cambio de fecha, y por qué unos entran primeros
// y otros últimos. Mapa real (Natural Earth 110m) en props_atlas.js.
const A = require('./art.js');
const P = require('./props.js');
const K = require('./props_colonial.js');
const U = require('./props_tuneles.js');
const N = require('./props_anonuevo.js');
const M = require('./props_atlas.js');
const { rr, fs, ell, OUT } = A;

const W = 720, H = 1280;
const G = 794;

// coordenadas reales
const LOC = {
  kiribati: [-157.4, 1.9],
  sdq: [-69.9, 18.5],
  londres: [0, 51.5],
  baker: [-176.47, 0.19],
  howland: [-176.62, 0.81],
  niue: [-169.87, -19.05],
  samoaAm: [-170.7, -14.28],
  samoa: [-172.1, -13.76],
};

function titulo(ctx, l1, l2, y, size) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const sz = size || 52;
  [l1, l2].forEach((l, i) => {
    if (!l) return;
    ctx.font = `700 ${sz}px Poppins`;
    ctx.lineWidth = sz * 0.26; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
    ctx.strokeText(l, W / 2, y + i * sz * 1.12);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(l, W / 2, y + i * sz * 1.12);
  });
}

function fondo(ctx, t, n) {
  N.cieloFiesta(ctx, W, H);
  N.estrellas(ctx, W, 980, t, n || 60);
}

// mapa mundi completo, el atlas de siempre
function atlasMundo(ctx, y, h, opt) {
  return M.mapa(ctx, 360, y, 660, h, Object.assign({ husos: true }, opt || {}));
}
// panel del Pacífico, donde vive toda la historia
function atlasPacifico(ctx, y, h, opt) {
  return M.mapa(ctx, 360, y, 660, h, Object.assign(
    { lon0: 128, lon1: 248, lat0: -34, lat1: 34, husos: true }, opt || {}));
}

// ------------------------------------------------------------------ planos
// 1 · 0.00-3.36
function p1(ctx, t, lt) {
  fondo(ctx, t);
  N.globo(ctx, 360, 600, 215, t, { noche: 1 });
  N.fuegos(ctx, W, H, t, 3, { r: 90 });
  if (lt > 0.5) titulo(ctx, 'EL AÑO NUEVO', 'NO LLEGA A LA VEZ', 220, 54);
  P.vignette(ctx, W, H, 0.38);
}

// 2 · 3.36-6.72
function p2(ctx, t, lt) {
  fondo(ctx, t);
  N.globo(ctx, 360, 620, 190, t, { noche: 1 });
  ctx.save();
  ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.setLineDash([20, 14]); ctx.lineDashOffset = -t * 42;
  ctx.beginPath(); ctx.ellipse(360, 620, 248, 112, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  P.bigNumber(ctx, '26 HORAS', 360, 260, 76, '#ffd84d');
  if (lt > 1.0) P.labelChip(ctx, 'EN DAR LA VUELTA AL PLANETA', 360, 340, { size: 26, bg: 'rgba(28,16,48,0.92)' });
  P.vignette(ctx, W, H, 0.38);
}

// 3 · 6.72-9.44 · la Tierra gira
function p3(ctx, t, lt) {
  fondo(ctx, t);
  P.sun(ctx, 108, 420, 56, '#ffd07a');
  N.globo(ctx, 400, 600, 185, t, { noche: -1 });
  ctx.save();
  ctx.strokeStyle = '#58d2e0'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(400, 600, 232, -1.1, 0.5); ctx.stroke();
  const ex = 400 + Math.cos(0.5) * 232, ey = 600 + Math.sin(0.5) * 232;
  ctx.translate(ex, ey); ctx.rotate(0.5 + Math.PI / 2);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-20, -11); ctx.lineTo(-20, 11); ctx.closePath();
  fs(ctx, '#58d2e0', 0);
  ctx.restore();
  titulo(ctx, 'LA TIERRA GIRA', null, 250, 56);
  P.vignette(ctx, W, H, 0.36);
}

// 4 · 9.44-14.60 · 360 grados en 24 horas
function p4(ctx, t, lt) {
  fondo(ctx, t);
  N.globo(ctx, 360, 640, 180, t, { noche: 1 });
  // marcas de grados alrededor
  ctx.save();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(360 + Math.cos(a) * 206, 640 + Math.sin(a) * 206);
    ctx.lineTo(360 + Math.cos(a) * 230, 640 + Math.sin(a) * 230);
    ctx.strokeStyle = 'rgba(255,216,77,0.8)'; ctx.lineWidth = 5; ctx.stroke();
  }
  ctx.restore();
  P.bigNumber(ctx, '360°', 360, 250, 74, '#ffd84d');
  if (lt > 1.4) P.labelChip(ctx, 'UNA VUELTA ENTERA', 360, 324, { size: 27, bg: 'rgba(28,16,48,0.92)' });
  if (lt > 2.8) P.labelChip(ctx, 'CADA 24 HORAS', 360, 392, { size: 30, bg: 'rgba(123,63,228,0.96)' });
  P.vignette(ctx, W, H, 0.36);
}

// 5 · 14.60-17.04 · quince grados por hora
function p5(ctx, t, lt) {
  fondo(ctx, t);
  N.relojGrande(ctx, 360, 600, 150, 3, 0, {});
  P.bigNumber(ctx, '15° POR HORA', 360, 300, 62, '#ffd84d');
  if (lt > 0.8) P.labelChip(ctx, '360° ÷ 24 H', 360, 382, { size: 30, bg: 'rgba(28,16,48,0.92)' });
  P.vignette(ctx, W, H, 0.36);
}

// 6 · 17.04-21.50 · el mapa real partido en husos
function p6(ctx, t, lt) {
  fondo(ctx, t);
  atlasMundo(ctx, 560, 330, {});
  P.labelChip(ctx, '24 HUSOS HORARIOS', 360, 300, { size: 32, bg: 'rgba(123,63,228,0.96)' });
  if (lt > 1.8) P.labelChip(ctx, 'FRANJAS DE 15 GRADOS', 360, 790, { size: 27, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.34);
}

// 7 · 21.50-25.60 · dentro de un huso todos los relojes marcan lo mismo
function p7(ctx, t, lt) {
  fondo(ctx, t);
  atlasMundo(ctx, 540, 300, {
    dibuja: (c, pr) => {
      // resalta una franja de 15 grados
      const a = pr(-75, 84), b = pr(-60, -60);
      c.fillStyle = 'rgba(255,216,77,0.28)';
      c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      c.strokeStyle = '#ffd84d'; c.lineWidth = 4;
      c.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      const p = M.punto(c, pr, LOC.sdq[0], LOC.sdq[1], '#ffd84d', t, 1.1);
      M.etiqueta(c, p[0], p[1], 'RD', { dx: 42, dy: -30, size: 20 });
    },
  });
  N.relojGrande(ctx, 180, 842, 76, 9, 0, {});
  N.relojGrande(ctx, 360, 842, 76, 9, 0, {});
  N.relojGrande(ctx, 540, 842, 76, 9, 0, {});
  if (lt > 1.2) titulo(ctx, 'TODOS LOS RELOJES', 'MARCAN LO MISMO', 258, 44);
  P.vignette(ctx, W, H, 0.34);
}

// 8 · 25.60-28.60 · el sol sale primero por el este
function p8(ctx, t, lt) {
  fondo(ctx, t);
  P.sun(ctx, 606, 430, 54, '#ffd07a');
  N.globo(ctx, 320, 620, 180, t, { noche: 1 });
  P.labelChip(ctx, 'EL SOL SALE ANTES POR EL ESTE', 360, 276, { size: 26, bg: 'rgba(28,16,48,0.92)' });
  N.flechaHoras(ctx, 200, 880, 560, 880, 'HACIA EL ESTE', { alto: 70, size: 26 });
  P.vignette(ctx, W, H, 0.36);
}

// 9 · 28.60-31.84 · cada huso, una hora por delante
function p9(ctx, t, lt) {
  fondo(ctx, t);
  atlasMundo(ctx, 540, 320, {});
  const xs = [150, 270, 390, 510];
  ['+1 H', '+2 H', '+3 H', '+4 H'].forEach((s, i) => {
    if (lt > 0.3 + i * 0.45) P.labelChip(ctx, s, xs[i], 800, { size: 26, bg: 'rgba(123,63,228,0.96)' });
  });
  titulo(ctx, 'CADA HUSO,', 'UNA HORA MÁS', 258, 46);
  P.vignette(ctx, W, H, 0.34);
}

// 10 · 31.84-34.50 · si das la vuelta completa
function p10(ctx, t, lt) {
  fondo(ctx, t);
  N.globo(ctx, 360, 600, 170, t, { noche: 1 });
  ctx.save();
  ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 60;
  ctx.beginPath(); ctx.arc(360, 600, 228, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  titulo(ctx, 'DAS LA VUELTA', 'COMPLETA', 252, 50);
  P.vignette(ctx, W, H, 0.36);
}

// 11 · 34.50-36.56 · te sobra un día
function p11(ctx, t, lt) {
  fondo(ctx, t);
  N.hojaCalendario(ctx, 252, 600, 1.05, '31', 'DICIEMBRE', {});
  N.hojaCalendario(ctx, 470, 600, 1.05, '31', 'DICIEMBRE', { cab: '#7b3fe4' });
  titulo(ctx, 'TE SOBRA UN DÍA', null, 300, 52);
  P.vignette(ctx, W, H, 0.36);
}

// 12 · 36.56-39.92 · hace falta una raya
function p12(ctx, t, lt) {
  fondo(ctx, t);
  atlasPacifico(ctx, 580, 330, {
    dibuja: (c, pr) => M.lineaFecha(c, pr, Math.min(1, lt / 1.3), { lw: 7 }),
  });
  titulo(ctx, 'HACE FALTA UNA RAYA', 'DONDE CAMBIE LA FECHA', 258, 40);
  P.vignette(ctx, W, H, 0.34);
}

// 13 · 39.92-44.50 · se acordó en 1884
function p13(ctx, t, lt) {
  fondo(ctx, t);
  K.documento(ctx, 360, 580, 1.25, { title: 'ACUERDO' });
  P.labelChip(ctx, '1884', 360, 290, { size: 44, bg: 'rgba(123,63,228,0.96)' });
  if (lt > 2.0) P.labelChip(ctx, 'SE ACORDÓ DÓNDE PONERLA', 360, 822, { size: 27, bg: 'rgba(28,16,48,0.92)' });
  P.vignette(ctx, W, H, 0.36);
}

// 14 · 44.50-49.12 · en mitad del Pacífico
function p14(ctx, t, lt) {
  fondo(ctx, t);
  atlasPacifico(ctx, 580, 330, {
    dibuja: (c, pr) => M.lineaFecha(c, pr, 1, { lw: 7 }),
  });
  P.labelChip(ctx, 'LÍNEA DE CAMBIO DE FECHA', 360, 300, { size: 28, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  if (lt > 1.8) titulo(ctx, 'EN MITAD DEL PACÍFICO', null, 806, 42);
  P.vignette(ctx, W, H, 0.34);
}

// 15 · 49.12-52.40 · a un lado el día empieza
function p15(ctx, t, lt) {
  fondo(ctx, t);
  atlasPacifico(ctx, 560, 330, {
    dibuja: (c, pr) => {
      const a = pr(180, 34), b = pr(248, -34);
      c.fillStyle = 'rgba(88,210,224,0.22)';
      c.fillRect(Math.min(a[0], b[0]), a[1], Math.abs(b[0] - a[0]), b[1] - a[1]);
      M.lineaFecha(c, pr, 1, { lw: 7 });
    },
  });
  titulo(ctx, 'A UN LADO', 'EL DÍA EMPIEZA', 252, 48);
  if (lt > 1.4) P.labelChip(ctx, 'ES YA 1 DE ENERO', 360, 790, { size: 28, bg: 'rgba(88,210,224,0.95)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.34);
}

// 16 · 52.40-54.80 · al otro se está acabando
function p16(ctx, t, lt) {
  fondo(ctx, t);
  atlasPacifico(ctx, 560, 330, {
    dibuja: (c, pr) => {
      const a = pr(128, 34), b = pr(180, -34);
      c.fillStyle = 'rgba(240,106,155,0.2)';
      c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      M.lineaFecha(c, pr, 1, { lw: 7 });
    },
  });
  titulo(ctx, 'AL OTRO', 'SE ESTÁ ACABANDO', 252, 48);
  if (lt > 0.9) P.labelChip(ctx, 'TODAVÍA ES 31 DE DICIEMBRE', 360, 790, { size: 27, bg: 'rgba(240,106,155,0.95)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.34);
}

// 17 · 54.80-59.00 · las Islas de la Línea
function p17(ctx, t, lt) {
  fondo(ctx, t);
  atlasPacifico(ctx, 580, 340, {
    dibuja: (c, pr) => {
      M.lineaFecha(c, pr, 1, { lw: 7 });
      const p = M.punto(c, pr, LOC.kiribati[0], LOC.kiribati[1], '#58d2e0', t, 1.4);
      M.etiqueta(c, p[0], p[1], 'ISLAS DE LA LÍNEA', { dx: 10, dy: -44, size: 22 });
    },
  });
  P.labelChip(ctx, 'KIRIBATI', 360, 300, { size: 38, bg: 'rgba(123,63,228,0.96)' });
  if (lt > 2.2) P.labelChip(ctx, 'PEGADAS A LA RAYA, DEL LADO QUE EMPIEZA', 360, 820, { size: 23, bg: 'rgba(28,16,48,0.92)' });
  P.vignette(ctx, W, H, 0.34);
}

// 18 · 59.00-62.80 · catorce horas de adelanto
function p18(ctx, t, lt) {
  fondo(ctx, t);
  N.relojGrande(ctx, 206, 480, 120, 0, 0, {});
  N.relojGrande(ctx, 514, 480, 120, 10, 0, {});
  N.husoChip(ctx, 'KIRIBATI', 206, 636, 'rgba(123,63,228,0.96)');
  N.husoChip(ctx, 'LONDRES', 514, 636, 'rgba(58,70,120,0.96)');
  P.labelChip(ctx, 'UTC+14', 206, 696, { size: 30, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.labelChip(ctx, 'UTC+0', 514, 696, { size: 30, bg: 'rgba(226,226,240,0.95)', fg: '#1c1030' });
  titulo(ctx, '14 HORAS DE ADELANTO', null, 288, 44);
  P.vignette(ctx, W, H, 0.34);
}

// 19 · 62.80-66.40 · las primeras tierras del planeta
function p19(ctx, t, lt) {
  N.cieloFiesta(ctx, W, H);
  N.estrellas(ctx, W, 700, t, 40);
  N.marPlano(ctx, W, H, 700, t, {});
  N.atolon(ctx, 360, 880, 230, 92, {});
  N.palmaCorta(ctx, 268, 836, 1.0, t, {});
  N.palmaCorta(ctx, 452, 844, 0.82, t + 1.4, {});
  N.fuegos(ctx, W, H, t, 5, { r: 110 });
  N.confeti(ctx, W, 760, t, 24);
  titulo(ctx, 'LAS PRIMERAS TIERRAS', 'DEL PLANETA', 258, 44);
  P.vignette(ctx, W, H, 0.34);
}

// 20 · 66.40-70.50 · allí las doce, aquí las seis
function p20(ctx, t, lt) {
  fondo(ctx, t);
  N.relojGrande(ctx, 206, 440, 112, 12, 0, {});
  N.relojGrande(ctx, 514, 440, 112, 6, 0, {});
  N.husoChip(ctx, 'KIRIBATI', 206, 580, 'rgba(123,63,228,0.96)');
  N.husoChip(ctx, 'SANTO DOMINGO', 514, 580, 'rgba(255,216,77,0.97)');
  atlasMundo(ctx, 790, 190, {
    dibuja: (c, pr) => {
      M.punto(c, pr, LOC.kiribati[0], LOC.kiribati[1], '#58d2e0', t, 0.9);
      M.punto(c, pr, LOC.sdq[0], LOC.sdq[1], '#ffd84d', t, 0.9);
    },
  });
  if (lt > 1.4) P.labelChip(ctx, '6 DE LA MAÑANA DEL 31', 360, 660, { size: 27, bg: 'rgba(28,16,48,0.92)' });
  P.vignette(ctx, W, H, 0.34);
}

// 21 · 70.50-74.88 · dieciocho horas de año viejo
function p21(ctx, t, lt) {
  N.cieloAmanecer(ctx, W, H);
  P.sun(ctx, 648, 300, 50, '#ffd07a');
  K.casaColonial(ctx, 120, G, 0.64, { col: '#8a6f84', win: '#4e3d63' });
  U.catedral(ctx, 330, G, 0.58, { col: '#9c7f8e', techo: '#7a5f70', win: '#4e3d63' });
  K.casaColonial(ctx, 556, G, 0.6, { col: '#94788a', win: '#4e3d63' });
  K.adoquines(ctx, W, H, G);
  A.person(ctx, { x: 360, y: G + 112, s: 1.1, shirt: '#2f6f8a', pants: '#3b4a6b', mood: 'calm', t });
  N.flechaHoras(ctx, 150, 340, 580, 340, '18 HORAS DE AÑO VIEJO', { alto: 110, size: 27 });
  if (lt > 2.0) titulo(ctx, 'TODAVÍA LES QUEDAN', null, 480, 44);
  P.vignette(ctx, W, H, 0.34);
}

// 22 · 74.88-77.50 · medianoche en Santo Domingo
function p22(ctx, t, lt) {
  fondo(ctx, t);
  K.casaColonial(ctx, 110, G, 0.66, { col: '#3b2d63', win: '#211845' });
  U.catedral(ctx, 320, G, 0.62, { col: '#43356d', techo: '#5a4489', win: '#2b2049' });
  K.casaColonial(ctx, 548, G, 0.6, { col: '#3b2d63', win: '#211845' });
  K.adoquines(ctx, W, H, G);
  N.fuegos(ctx, W, H, t, 6, { r: 120 });
  N.relojGrande(ctx, 360, 300, 96, 12, 0, {});
  titulo(ctx, 'MEDIANOCHE', 'EN SANTO DOMINGO', 452, 46);
  P.vignette(ctx, W, H, 0.36);
}

// 23 · 77.50-80.16 · y sigue ocho horas más
function p23(ctx, t, lt) {
  fondo(ctx, t);
  atlasMundo(ctx, 560, 330, {
    dibuja: (c, pr) => { M.punto(c, pr, LOC.sdq[0], LOC.sdq[1], '#ffd84d', t, 1.0); },
  });
  N.flechaHoras(ctx, 300, 790, 120, 790, '8 HORAS MÁS', { alto: 80, size: 27 });
  titulo(ctx, 'LA COSA SIGUE', null, 290, 50);
  P.vignette(ctx, W, H, 0.34);
}

// 24 · 80.16-84.32 · Niue y Samoa Americana
function p24(ctx, t, lt) {
  fondo(ctx, t);
  atlasPacifico(ctx, 580, 340, {
    dibuja: (c, pr) => {
      M.lineaFecha(c, pr, 1, { lw: 7 });
      let p = M.punto(c, pr, LOC.niue[0], LOC.niue[1], '#f06a9b', t, 1.2);
      M.etiqueta(c, p[0], p[1], 'NIUE', { dx: -104, dy: 58, size: 20 });
      p = M.punto(c, pr, LOC.samoaAm[0], LOC.samoaAm[1], '#f06a9b', t + 0.5, 1.2);
      M.etiqueta(c, p[0], p[1], 'SAMOA AMERICANA', { dx: 104, dy: -52, size: 20 });
    },
  });
  titulo(ctx, 'LOS ÚLTIMOS SITIOS', 'HABITADOS', 258, 44);
  P.vignette(ctx, W, H, 0.34);
}

// 25 · 84.32-88.00 · Baker y Howland
function p25(ctx, t, lt) {
  fondo(ctx, t);
  atlasPacifico(ctx, 580, 340, {
    dibuja: (c, pr) => {
      M.lineaFecha(c, pr, 1, { lw: 7 });
      const p = M.punto(c, pr, LOC.baker[0], LOC.baker[1], '#d4493f', t, 1.4);
      M.punto(c, pr, LOC.howland[0], LOC.howland[1], '#d4493f', t + 0.4, 1.0);
      M.etiqueta(c, p[0], p[1], 'BAKER Y HOWLAND', { dx: -92, dy: 54, size: 20 });
    },
  });
  titulo(ctx, 'LOS ÚLTIMOS', 'DE TODOS', 258, 50);
  if (lt > 2.0) P.labelChip(ctx, 'ESTADOS UNIDOS · UTC-12', 360, 820, { size: 26, bg: 'rgba(212,73,63,0.96)' });
  P.vignette(ctx, W, H, 0.34);
}

// 26 · 88.00-91.68 · ahí no vive nadie
function p26(ctx, t, lt) {
  N.cieloFiesta(ctx, W, H);
  N.estrellas(ctx, W, 740, t, 40);
  N.marPlano(ctx, W, H, 740, t, {});
  N.islote(ctx, 360, 906, 0.95, { palmas: false });
  titulo(ctx, 'AHÍ NO VIVE', 'NADIE', 252, 58);
  if (lt > 1.4) P.labelChip(ctx, 'EL AÑO TERMINA SIN TESTIGOS', 360, 404, { size: 27, bg: 'rgba(28,16,48,0.92)' });
  P.vignette(ctx, W, H, 0.42);
}

// 27 · 91.68-95.00 · la raya hace zigzag
function p27(ctx, t, lt) {
  fondo(ctx, t);
  atlasPacifico(ctx, 580, 340, {
    dibuja: (c, pr) => M.lineaFecha(c, pr, 1, { lw: 8, solida: true }),
  });
  titulo(ctx, 'LA RAYA NO ES RECTA', null, 290, 48);
  if (lt > 1.2) P.labelChip(ctx, 'HACE ZIGZAG', 360, 820, { size: 30, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.34);
}

// 28 · 95.00-98.00 · cada país elige su lado
function p28(ctx, t, lt) {
  fondo(ctx, t);
  atlasPacifico(ctx, 580, 340, {
    dibuja: (c, pr) => M.lineaFecha(c, pr, 1, { lw: 8, solida: true }),
  });
  titulo(ctx, 'CADA PAÍS ELIGE', 'DE QUÉ LADO SE PONE', 252, 44);
  P.vignette(ctx, W, H, 0.34);
}

// 29 · 98.00-103.96 · Kiribati la movió en 1995
function p29(ctx, t, lt) {
  fondo(ctx, t);
  atlasPacifico(ctx, 580, 340, {
    dibuja: (c, pr) => {
      M.lineaFecha1994(c, pr, { lw: 9, col: 'rgba(226,226,245,0.85)' });
      M.lineaFecha(c, pr, 1, { lw: 8, solida: true });
      const p = M.punto(c, pr, LOC.kiribati[0], LOC.kiribati[1], '#58d2e0', t, 1.3);
      M.etiqueta(c, p[0], p[1], 'KIRIBATI', { dx: 10, dy: -46, size: 21 });
      const q = pr(180, -22);
      M.etiqueta(c, q[0], q[1], 'ANTES DE 1995', { dx: -96, dy: 30, size: 19, bg: 'rgba(90,90,120,0.95)' });
    },
  });
  P.labelChip(ctx, '1995', 360, 290, { size: 40, bg: 'rgba(123,63,228,0.96)' });
  if (lt > 1.6) P.labelChip(ctx, 'MOVIÓ LA RAYA HACIA EL ESTE', 360, 818, { size: 26, bg: 'rgba(28,16,48,0.92)' });
  if (lt > 3.4) P.labelChip(ctx, 'PARA QUE TODAS SUS ISLAS TUVIERAN LA MISMA FECHA', 360, 876, { size: 20, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.34);
}

// 30 · 103.96-108.50 · Samoa cruzó al otro lado en 2011
function p30(ctx, t, lt) {
  fondo(ctx, t);
  atlasPacifico(ctx, 580, 340, {
    dibuja: (c, pr) => {
      M.lineaFecha(c, pr, 1, { lw: 8, solida: true });
      const p = M.punto(c, pr, LOC.samoa[0], LOC.samoa[1], '#9be86a', t, 1.4);
      M.etiqueta(c, p[0], p[1], 'SAMOA', { dx: -98, dy: -46, size: 21 });
      // flecha cruzando la raya
      const a = pr(-168, -9), b = pr(-178, -13.4);
      c.save();
      c.strokeStyle = '#9be86a'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, a[1] - 34, b[0], b[1]); c.stroke();
      c.restore();
    },
  });
  P.labelChip(ctx, 'SAMOA, 2011', 360, 290, { size: 36, bg: 'rgba(123,63,228,0.96)' });
  if (lt > 1.8) P.labelChip(ctx, 'CRUZÓ AL OTRO LADO', 360, 820, { size: 28, bg: 'rgba(155,232,106,0.95)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.34);
}

// 31 · 108.50-112.40 · ese día no existió
function p31(ctx, t, lt) {
  fondo(ctx, t);
  N.hojaCalendario(ctx, 360, 560, 1.4, '30', 'DICIEMBRE', { tachado: lt > 0.6 });
  titulo(ctx, 'ESE DÍA ALLÍ', 'NO EXISTIÓ', 250, 54);
  if (lt > 2.0) P.labelChip(ctx, 'PASARON DEL 29 AL 31', 360, 790, { size: 28, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.38);
}

// 32 · 112.40-114.48 · ¿con quién brindas?
function p32(ctx, t, lt) {
  fondo(ctx, t);
  N.fuegos(ctx, W, H, t, 5, { r: 110 });
  N.copa(ctx, 288, 660, 1.5, -0.2, {});
  N.copa(ctx, 440, 660, 1.5, 0.2, {});
  N.confeti(ctx, W, 860, t, 30);
  titulo(ctx, '¿CON QUIÉN', 'VAS A BRINDAR?', 252, 52);
  P.vignette(ctx, W, H, 0.36);
}

// 33 · 114.48-116.00 · comenta
function p33(ctx, t, lt) {
  fondo(ctx, t);
  N.fuegos(ctx, W, H, t, 4, { r: 100 });
  N.copa(ctx, 288, 680, 1.4, -0.2, {});
  N.copa(ctx, 440, 680, 1.4, 0.2, {});
  P.labelChip(ctx, 'DÍMELO EN COMENTARIOS', 360, 330, { size: 32, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.36);
}

// 34 · 116.00-118.00 · mándaselo al que está lejos
function p34(ctx, t, lt) {
  fondo(ctx, t);
  N.globo(ctx, 360, 600, 185, t, { noche: 1 });
  N.marca(ctx, 268, 596, 1.0, '#58d2e0', t);
  N.marca(ctx, 488, 556, 1.0, '#f06a9b', t + 0.6);
  ctx.save();
  ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 30;
  ctx.beginPath(); ctx.moveTo(268, 596); ctx.quadraticCurveTo(378, 466, 488, 556); ctx.stroke();
  ctx.restore();
  titulo(ctx, 'MÁNDASELO', 'AL QUE ESTÁ LEJOS', 248, 48);
  P.vignette(ctx, W, H, 0.36);
}

// 35 · 118.00-fin · feliz año
function p35(ctx, t, lt) {
  fondo(ctx, t);
  N.fuegos(ctx, W, H, t, 7, { r: 130 });
  N.confeti(ctx, W, H, t, 48);
  P.bigNumber(ctx, '2027', 360, 580, 150, '#ffd84d');
  titulo(ctx, 'FELIZ AÑO', null, 400, 60);
  if (lt > 0.6) P.labelChip(ctx, 'SÍGUEME PARA MÁS DATOS REALES', 360, 714, { size: 27, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.34);
}

const SHOTS = [
  { a: 0.00, b: 3.36, f: p1 }, { a: 3.36, b: 6.72, f: p2 }, { a: 6.72, b: 9.44, f: p3 },
  { a: 9.44, b: 14.60, f: p4 }, { a: 14.60, b: 17.04, f: p5 }, { a: 17.04, b: 21.50, f: p6 },
  { a: 21.50, b: 25.60, f: p7 }, { a: 25.60, b: 28.60, f: p8 }, { a: 28.60, b: 31.84, f: p9 },
  { a: 31.84, b: 34.50, f: p10 }, { a: 34.50, b: 36.56, f: p11 }, { a: 36.56, b: 39.92, f: p12 },
  { a: 39.92, b: 44.50, f: p13 }, { a: 44.50, b: 49.12, f: p14 }, { a: 49.12, b: 52.40, f: p15 },
  { a: 52.40, b: 54.80, f: p16 }, { a: 54.80, b: 59.00, f: p17 }, { a: 59.00, b: 62.80, f: p18 },
  { a: 62.80, b: 66.40, f: p19 }, { a: 66.40, b: 70.50, f: p20 }, { a: 70.50, b: 74.88, f: p21 },
  { a: 74.88, b: 77.50, f: p22 }, { a: 77.50, b: 80.16, f: p23 }, { a: 80.16, b: 84.32, f: p24 },
  { a: 84.32, b: 88.00, f: p25 }, { a: 88.00, b: 91.68, f: p26 }, { a: 91.68, b: 95.00, f: p27 },
  { a: 95.00, b: 98.00, f: p28 }, { a: 98.00, b: 103.96, f: p29 }, { a: 103.96, b: 108.50, f: p30 },
  { a: 108.50, b: 112.40, f: p31 }, { a: 112.40, b: 114.48, f: p32 }, { a: 114.48, b: 116.00, f: p33 },
  { a: 116.00, b: 118.00, f: p34 }, { a: 118.00, b: 999, f: p35 },
];

module.exports = { SHOTS, W, H, G };
