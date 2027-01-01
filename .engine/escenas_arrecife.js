'use strict';
// Planos del vídeo de datos curiosos del 01/01/2027: el arrecife de coral fósil
// en pleno desierto, junto al Lago Enriquillo. Ficha 17 del banco.
// Espacio de diseño 720x1280; línea de suelo sobre el 62% (y=794).
const A = require('./art.js');
const P = require('./props.js');
const R = require('./props_arrecife.js');
const { rr, fs, ell, OUT } = A;
const { T } = R;

const W = 720, H = 1280;
const G = 794; // suelo

function titulo(ctx, l1, l2, y, size) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const s = size || 54;
  [l1, l2].forEach((l, i) => {
    if (!l) return;
    ctx.font = `700 ${s}px Poppins`;
    ctx.lineWidth = s * 0.26; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
    ctx.strokeText(l, W / 2, y + i * s * 1.12);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(l, W / 2, y + i * s * 1.12);
  });
}

// fondo base del desierto, reutilizable
function fondoDesierto(ctx, t, opt = {}) {
  R.cieloDesierto(ctx, W, H, opt.cielo || 'duro');
  R.solDuro(ctx, opt.sx || 572, opt.sy || 188, opt.sr || 52, t);
  P.mountain(ctx, 150, G - 16, 420, 210, '#8d7fa8');
  P.mountain(ctx, 560, G - 16, 380, 168, '#7a6d96');
  R.sueloSeco(ctx, W, H, G, opt);
  R.polvillo(ctx, W, H, t, 22);
}

// 1 · 0.0-4.0 · GANCHO: un arrecife de coral en la zona más seca del país
function p1(ctx, t, lt) {
  fondoDesierto(ctx, t);
  R.cactusSeco(ctx, 86, G + 56, 1.15);
  R.matojo(ctx, 646, G + 74, 1.2);
  // el bloque de arrecife fosilizado, enorme, en primer plano
  const zoom = 1.72 + Math.min(0.14, lt * 0.045);
  R.bloqueFosil(ctx, 372, G + 150, zoom, t);
  if (lt > 1.5) P.labelChip(ctx, 'CORAL', 372, G - 88, { size: 34, bg: 'rgba(212,73,63,0.96)' });
  if (lt > 2.4) titulo(ctx, 'UN ARRECIFE', 'EN EL DESIERTO', 252, 58);
}

// 2 · 4.0-8.3 · una treintena de especies, a kilómetros del mar
function p2(ctx, t, lt) {
  fondoDesierto(ctx, t, { sx: 120, sy: 168, sr: 44 });
  // hilera de corales fósiles de formas distintas, saliendo del suelo seco
  const formas = [
    (x, s) => R.coralCerebro(ctx, x, G + 52, s),
    (x, s) => R.coralCuerno(ctx, x, G + 58, s),
    (x, s) => R.coralDedos(ctx, x, G + 54, s),
    (x, s) => R.coralCerebro(ctx, x, G + 48, s * 0.86),
  ];
  formas.forEach((f, i) => {
    const ap = Math.min(1, Math.max(0, (lt - i * 0.28) / 0.4));
    if (ap <= 0) return;
    ctx.save();
    ctx.globalAlpha = ap;
    f(112 + i * 166, (0.86 + 0.16 * ap) * 1.05);
    ctx.restore();
  });
  if (lt > 1.9) P.bigNumber(ctx, '30', W / 2, 300, 132, '#ffd84d');
  if (lt > 2.2) P.labelChip(ctx, 'ESPECIES DE CORAL DURO', W / 2, 394, { size: 30, bg: 'rgba(109,51,214,0.95)' });
  if (lt > 3.2) P.labelChip(ctx, 'Y EL MAR ESTÁ A KILÓMETROS', W / 2, 462, { size: 28, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
}

// 3 · 8.3-12.6 · dónde: junto al Lago Enriquillo, suroeste, pegado a Haití
function p3(ctx, t, lt) {
  // mar alrededor
  ctx.fillStyle = R.grad(ctx, 0, 0, 0, H, [[0, '#2f9ab0'], [1, '#14607a']]);
  ctx.fillRect(0, 0, W, H);
  R.burbujas(ctx, W, H, t, 8);
  // la isla, grande y centrada
  P.hispaniola(ctx, W / 2, 660, 1.74, {});
  // el lago, dentro de la isla, al suroeste
  ell(ctx, 292, 700, 42, 16, '#1b7f96', 5);
  if (lt > 0.4) P.pin(ctx, 292, 684, 1.35, t, '#d4493f');
  if (lt > 0.9) P.labelChip(ctx, 'LAGO ENRIQUILLO', 300, 534, { size: 30, bg: 'rgba(212,73,63,0.96)' });
  if (lt > 2.0) P.labelChip(ctx, 'SUROESTE', 490, 846, { size: 28, bg: 'rgba(109,51,214,0.95)' });
  if (lt > 2.9) P.labelChip(ctx, 'PEGADO A HAITÍ', 214, 846, { size: 26, bg: 'rgba(28,16,48,0.9)' });
  titulo(ctx, 'AQUÍ', null, 300, 64);
}

// 4 · 12.6-17.9 · hace nueve mil años esto era una bahía del Caribe
function p4(ctx, t, lt) {
  R.cieloSubmarino(ctx, W, H);
  R.superficie(ctx, W, 150, t);
  R.rayosLuz(ctx, W, H, t);
  // fondo marino vivo: los mismos corales, pero con color
  R.coralCerebro(ctx, 126, G + 40, 1.0, T.coralRosa, T.coralRosaOsc);
  R.coralCuerno(ctx, 312, G + 48, 1.12, T.coralNaranja, T.coralNaranjaOsc);
  R.coralDedos(ctx, 506, G + 44, 1.06, T.coralMorado, T.coralLilaOsc);
  R.coralCuerno(ctx, 642, G + 36, 0.82, T.coralLila, T.coralLilaOsc);
  P.wetSeabed && null;
  ctx.fillStyle = R.grad(ctx, 0, G + 50, 0, H, [[0, '#caa96f'], [1, '#9b8455']]);
  ctx.fillRect(0, G + 50, W, H - G - 50);
  // peces
  for (let i = 0; i < 7; i++) {
    const x = ((t * 36 + i * 121) % (W + 160)) - 80;
    const y = 300 + ((i * 97) % 340);
    P.fish(ctx, x, y, 0.9 + (i % 3) * 0.2, ['#ffd84d', '#e8657f', '#dff3f7'][i % 3]);
  }
  R.burbujas(ctx, W, H, t, 14);
  if (lt > 0.9) P.dateCard(ctx, W / 2, 272, [{ t: 'HACE 9.000 AÑOS', size: 44 }, { t: 'ESTO ERA MAR', size: 44, col: '#ffd84d' }], 540);
  if (lt > 3.0) P.labelChip(ctx, 'UNA BAHÍA DEL CARIBE', W / 2, 402, { size: 30, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
}

// 5 · 17.9-23.0 · el Yaque del Sur cierra la salida al mar
function p5(ctx, t, lt) {
  const k = Math.min(1, Math.max(0, (lt - 1.3) / 2.5));
  R.bahiaCenital(ctx, W, H, k, t);
  // el río bajando del nordeste y soltando sedimento justo en el canal
  R.rioSedimento(ctx, 500, 110, 540, 556, t, 0.8);
  if (lt > 0.4) P.labelChip(ctx, 'RÍO YAQUE DEL SUR', 370, 200, { size: 28, bg: 'rgba(109,51,214,0.96)' });
  if (lt > 1.5) P.labelChip(ctx, 'SEDIMENTOS', 540, 792, { size: 26, bg: 'rgba(168,133,79,0.97)' });
  if (lt > 0.9) P.labelChip(ctx, 'LA BAHÍA', 286, 640, { size: 30, bg: 'rgba(28,16,48,0.85)' });
  if (lt > 0.9) P.labelChip(ctx, 'MAR', 648, 264, { size: 26, bg: 'rgba(15,83,104,0.96)' });
  if (k > 0.75) P.labelChip(ctx, 'SALIDA AL MAR: CERRADA', W / 2, 898, { size: 30, bg: 'rgba(212,73,63,0.97)' });
  titulo(ctx, 'SE CERRÓ', null, 112, 54);
}

// 6 · 23.0-28.3 · el mar se retira y los corales quedan en seco
function p6(ctx, t, lt) {
  const k = Math.min(1, Math.max(0, (lt - 0.4) / 2.8)); // 0 con agua, 1 en seco
  const SUELO = 880;
  R.cieloSubmarino(ctx, W, H);
  ctx.save(); ctx.globalAlpha = k; R.cieloDesierto(ctx, W, H, 'duro'); ctx.restore();
  // la lámina de agua, que baja hasta desaparecer
  const yAgua = 120 + k * (SUELO - 60);
  if (k < 0.985) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, yAgua, W, H - yAgua); ctx.clip();
    R.cieloSubmarino(ctx, W, H);
    R.rayosLuz(ctx, W, H, t);
    ctx.restore();
    R.superficie(ctx, W, yAgua, t);
  }
  // relieve de fondo, visible ya en seco
  if (k > 0.55) {
    ctx.save(); ctx.globalAlpha = (k - 0.55) / 0.45;
    P.mountain(ctx, 170, SUELO, 420, 200, '#8d7fa8');
    P.mountain(ctx, 572, SUELO, 380, 160, '#7a6d96');
    ctx.restore();
  }
  // fondo
  ctx.fillStyle = R.grad(ctx, 0, SUELO, 0, H, [[0, '#caa96f'], [1, '#97804f']]);
  ctx.fillRect(0, SUELO, W, H - SUELO);
  ctx.lineWidth = 5; ctx.strokeStyle = A.OUT;
  ctx.beginPath(); ctx.moveTo(0, SUELO); ctx.lineTo(W, SUELO); ctx.stroke();
  // los corales, grandes y en primer plano, perdiendo el color al secarse
  const m = (vivo, fos) => (k < 0.5 ? vivo : fos);
  R.coralCerebro(ctx, 124, SUELO + 26, 1.5, m(T.coralRosa, T.fosil), m(T.coralRosaOsc, T.fosilOsc));
  R.coralCuerno(ctx, 346, SUELO + 34, 1.75, m(T.coralNaranja, T.fosil), m(T.coralNaranjaOsc, T.fosilOsc));
  R.coralDedos(ctx, 594, SUELO + 28, 1.5, m(T.coralMorado, T.fosil), m(T.coralLilaOsc, T.fosilOsc));
  if (k > 0.8) R.polvillo(ctx, W, H, t, 16);
  if (lt > 3.2) titulo(ctx, 'QUEDARON EN SECO', null, 300, 52);
  if (lt > 4.0) P.labelChip(ctx, 'FOSILIZADOS DONDE CRECIERON', W / 2, 388, { size: 27, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
}

// 7 · 28.3-32.5 · cómo se sabe: la hoja de Jimaní
function p7(ctx, t, lt) {
  R.cieloDesierto(ctx, W, H, 'atardecer');
  ctx.fillStyle = 'rgba(24,14,44,0.55)'; ctx.fillRect(0, 0, W, H);
  const sube = Math.min(1, lt / 0.45);
  ctx.save();
  ctx.translate(0, (1 - sube) * 70);
  ctx.globalAlpha = sube;
  R.hojaGeologica(ctx, W / 2, 560, 0.94, t, 'HOJA DE JIMANÍ', 'Servicio Geológico Nacional');
  ctx.restore();
  if (lt > 1.5) P.labelChip(ctx, 'ASÍ SE SABE', W / 2, 252, { size: 32, bg: 'rgba(109,51,214,0.96)' });
  if (lt > 2.6) P.labelChip(ctx, 'EL ARRECIFE ESTÁ CARTOGRAFIADO', W / 2, 912, { size: 26, bg: 'rgba(28,16,48,0.9)' });
}

// 8 · 32.5-35.7 · y un equipo internacional lo estudió en 2013
function p8(ctx, t, lt) {
  R.cieloDesierto(ctx, W, H, 'atardecer');
  ctx.fillStyle = 'rgba(24,14,44,0.58)'; ctx.fillRect(0, 0, W, H);
  const ap = Math.min(1, lt / 0.4);
  ctx.save(); ctx.globalAlpha = ap;
  R.fichaPaper(ctx, W / 2, 520, 1.0, [
    'ESTUDIO INTERNACIONAL',
    'Reuter y otros, 2013',
    'Int. Journal of Earth Sciences',
  ]);
  ctx.restore();
  if (lt > 1.2) P.bigNumber(ctx, '2013', W / 2, 760, 104, '#ffd84d');
  if (lt > 2.0) P.labelChip(ctx, 'CORALES FÓSILES DATADOS', W / 2, 872, { size: 27, bg: 'rgba(109,51,214,0.95)' });
}

// 9 · 35.7-38.7 · qué queda hoy: se pisa coral en pleno desierto
function p9(ctx, t, lt) {
  fondoDesierto(ctx, t, { sx: 600, sy: 200, sr: 50 });
  R.cactusSeco(ctx, 640, G + 60, 1.0);
  R.matojo(ctx, 92, G + 70, 1.1);
  // el suelo de coral fósil, en primer plano, y una bota encima
  R.coralCerebro(ctx, 180, G + 126, 1.35);
  R.coralDedos(ctx, 560, G + 132, 1.3);
  R.coralCuerno(ctx, 630, G + 112, 0.8);
  const baja = Math.min(1, lt / 0.6);
  ctx.save();
  ctx.translate(0, (1 - baja) * -120);
  R.bota(ctx, 366, G + 120, 1.45, t);
  ctx.restore();
  if (lt > 1.0) P.labelChip(ctx, 'HOY SE PISA CORAL', W / 2, 300, { size: 34, bg: 'rgba(212,73,63,0.96)' });
  if (lt > 1.9) P.labelChip(ctx, 'EN PLENO DESIERTO', W / 2, 372, { size: 30, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
}

// 10 · 38.7-42.6 · la pregunta para comentar, que retoma el dato del principio
function p10(ctx, t, lt) {
  fondoDesierto(ctx, t, { cielo: 'atardecer', sx: 150, sy: 214, sr: 48 });
  R.bloqueFosil(ctx, 372, G + 140, 1.5, t);
  R.cactusSeco(ctx, 96, G + 54, 0.95);
  ctx.fillStyle = 'rgba(18,10,36,0.42)'; ctx.fillRect(0, 0, W, H);
  titulo(ctx, '¿SABÍAS QUE', 'ESE DESIERTO', 236, 56);
  titulo(ctx, 'FUE MAR?', null, 362, 56);
  if (lt > 1.6) P.labelChip(ctx, 'DÍMELO EN COMENTARIOS', W / 2, 450, { size: 30, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
}

// 11 · 42.6-fin · cierre: mándaselo y sígueme
function p11(ctx, t, lt) {
  fondoDesierto(ctx, t, { cielo: 'atardecer', sx: 560, sy: 226, sr: 46 });
  R.coralCerebro(ctx, 180, G + 60, 1.0);
  R.coralCuerno(ctx, 372, G + 66, 1.15);
  R.coralDedos(ctx, 572, G + 60, 1.0);
  ctx.fillStyle = 'rgba(18,10,36,0.4)'; ctx.fillRect(0, 0, W, H);
  titulo(ctx, 'MÁNDASELO A QUIEN', 'PRESUME DE', 236, 48);
  titulo(ctx, 'CONOCER EL PAÍS', null, 344, 48);
  if (lt > 1.9) P.labelChip(ctx, 'SÍGUEME PARA MÁS DATOS REALES', W / 2, 446, { size: 28, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
}

const SHOTS = [
  { a: 0.0,  b: 4.0,  f: p1 },
  { a: 4.0,  b: 8.3,  f: p2 },
  { a: 8.3,  b: 12.6, f: p3 },
  { a: 12.6, b: 17.9, f: p4 },
  { a: 17.9, b: 23.0, f: p5 },
  { a: 23.0, b: 28.3, f: p6 },
  { a: 28.3, b: 32.5, f: p7 },
  { a: 32.5, b: 35.7, f: p8 },
  { a: 35.7, b: 38.7, f: p9 },
  { a: 38.7, b: 42.6, f: p10 },
  { a: 42.6, b: 99,   f: p11 },
];

module.exports = { SHOTS, W, H, G };
