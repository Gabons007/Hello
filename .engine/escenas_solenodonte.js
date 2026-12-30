'use strict';
// Planos del vídeo de datos curiosos del 30/12/2026: el solenodonte.
// Espacio de diseño 720x1280; línea de suelo sobre el 62% (y=794).
const A = require('./art.js');
const P = require('./props.js');
const S = require('./props_solenodonte.js');
const { rr, fs, ell, OUT } = A;
const { T } = S;

const W = 720, H = 1280;
const G = 794; // suelo

// ---------------------------------------------------------------- utilidades
function tituloDoble(ctx, l1, l2, y, size) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [l1, l2].forEach((l, i) => {
    if (!l) return;
    ctx.font = `700 ${size || 54}px Poppins`;
    ctx.lineWidth = (size || 54) * 0.26; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
    ctx.strokeText(l, W / 2, y + i * (size || 54) * 1.12);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(l, W / 2, y + i * (size || 54) * 1.12);
  });
}

function fondoBosque(ctx, t, opt = {}) {
  S.cieloNoche(ctx, W, H);
  S.estrellas(ctx, W, 520, t, 48);
  if (opt.luna !== false) S.luna(ctx, opt.lx || 596, opt.ly || 196, opt.lr || 44);
  S.mogote(ctx, 130, G - 40, 340, 230, '#2d2448');
  S.mogote(ctx, 520, G - 40, 390, 280, '#271f40');
  S.arbolNoche(ctx, 86, G - 10, 1.05, '#1d3a2b');
  S.arbolNoche(ctx, 648, G - 20, 0.92, '#18311f');
  S.suelo(ctx, W, H, G, {});
}

// ------------------------------------------------------------------- planos
// 1 · 0.0-5.25 · el gancho: muerde e inyecta veneno
function p1(ctx, t, lt) {
  fondoBosque(ctx, t);
  S.helecho(ctx, 92, G + 40, 1.25, T.hojaOsc);
  S.helecho(ctx, 640, G + 54, 1.4, T.hojaOsc);
  S.luciernagas(ctx, W, H, t, 12);

  // el animal, grande, mordiendo
  const zoom = 1.9 + Math.min(0.2, lt * 0.05);
  S.solenodonte(ctx, 400, G + 6, zoom, t, { boca: 'abierta' });

  // gota de veneno cayendo del hocico
  const ciclo = (lt * 0.8) % 1;
  ctx.save();
  ctx.shadowColor = 'rgba(183,232,79,0.85)'; ctx.shadowBlur = 24;
  ell(ctx, 282, 690 + ciclo * 90, 11, 14, T.veneno, 4);
  ctx.restore();

  if (lt > 1.1) P.labelChip(ctx, 'VENENO', 198, 560, { size: 32, bg: 'rgba(127,174,39,0.96)' });
  if (lt > 2.9) tituloDoble(ctx, 'MUERDE', 'E INYECTA VENENO', 246, 58);
}

// 2 · 5.25-9.1 · te sabes el nombre desde la escuela
function p2(ctx, t, lt) {
  S.cieloNoche(ctx, W, H, { top: '#211a44', mid: '#2e2456', bot: '#3a2a63' });
  S.estrellas(ctx, W, 400, t, 30);
  S.suelo(ctx, W, H, G + 60, { col: '#32241d' });

  // la hoja de cuaderno con el nombre
  const sube = Math.min(1, lt / 0.5);
  ctx.save();
  ctx.translate(0, (1 - sube) * 60);
  S.cuaderno(ctx, 360, 470, 1.26, { rot: -0.035 });
  ctx.save();
  ctx.translate(360, 470); ctx.rotate(-0.035);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 54px Poppins';
  ctx.fillStyle = '#23306b';
  ctx.fillText('SOLENODONTE', 10, -84);
  ctx.font = '700 30px Poppins';
  ctx.fillStyle = '#5a4a3a';
  ctx.fillText('Mamífero endémico', 10, -22);
  ctx.fillText('de La Española', 10, 22);
  ctx.restore();
  ctx.restore();

  // el bicho asomando por detrás del cuaderno
  S.solenodonte(ctx, 452, 718, 1.35, t, { anda: true });
  if (lt > 1.8) P.labelChip(ctx, 'LO DAN EN LA ESCUELA', 360, 268, { size: 30, bg: 'rgba(109,51,214,0.95)' });
}

// 3 · 9.1-13.95 · solo existe aquí, y caza de noche
function p3(ctx, t, lt) {
  S.cieloNoche(ctx, W, H);
  S.estrellas(ctx, W, 700, t, 54);
  S.luna(ctx, 92, 178, 34);

  // la isla
  ctx.save();
  ctx.translate(0, 0);
  P.hispaniola(ctx, 360, 470, 1.32, { col: '#2f6b4a' });
  ctx.restore();
  P.labelChip(ctx, 'LA ESPAÑOLA', 360, 596, { size: 32 });

  // pin sobre la isla
  P.pin(ctx, 430, 456, 1.15, t, '#ffd84d');

  // franja baja: el animal de noche
  S.suelo(ctx, W, H, G + 20, {});
  S.helecho(ctx, 120, G + 70, 1.1, T.hojaOsc);
  S.solenodonte(ctx, 420, G + 56, 1.45, t, { anda: true });
  S.luciernagas(ctx, W, H, t, 10);

  if (lt > 1.4) tituloDoble(ctx, 'EN NINGÚN OTRO', 'SITIO DEL PLANETA', 250, 50);
  if (lt > 3.3) P.labelChip(ctx, 'CAZA DE NOCHE', 360, 700, { size: 30, bg: 'rgba(127,174,39,0.96)' });
}

// 4 · 13.95-17.55 · el veneno no va en un colmillo
function p4(ctx, t, lt) {
  S.cieloNoche(ctx, W, H, { top: '#241236', mid: '#35204e', bot: '#1d1030' });
  // el hocico abierto, enorme
  S.hocicoClose(ctx, 336, 452, 1.25, t, { marcado: false });
  // el colmillo de serpiente, tachado
  ctx.save();
  const pop = Math.min(1, Math.max(0, (lt - 0.9) / 0.35));
  if (pop > 0) {
    ctx.translate(566, 764);
    ctx.scale(pop, pop);
    S.colmilloTachado(ctx, 0, 0, 1.25);
    ctx.restore();
    P.labelChip(ctx, 'NO ES UN COLMILLO', 404, 884, { size: 30, bg: 'rgba(212,73,63,0.96)' });
  } else { ctx.restore(); }
  if (lt > 0.2) tituloDoble(ctx, 'EL VENENO NO VA', 'DONDE TÚ CREES', 232, 50);
  P.vignette(ctx, W, H, 0.5);
}

// 5 · 17.55-21.45 · el surco del segundo incisivo, y el lagarto
function p5(ctx, t, lt) {
  S.cieloNoche(ctx, W, H, { top: '#1d1536', mid: '#2a2050', bot: '#191028' });
  // lámina del diente
  S.dienteSurco(ctx, 262, 452, 1.22, t, { flecha: true });
  P.labelChip(ctx, 'SEGUNDO DIENTE DE ABAJO', 404, 254, { size: 28, bg: 'rgba(109,51,214,0.95)' });
  P.labelChip(ctx, 'EL SURCO', 470, 414, { size: 30, bg: 'rgba(127,174,39,0.96)' });

  // el lagarto, que acaba paralizado
  const quieto = lt > 2.1;
  S.suelo(ctx, W, H, G + 20, {});
  S.lagarto(ctx, 404, G + 92, 1.85, t, { quieto, flip: true });
  if (quieto) P.labelChip(ctx, 'PARALIZADO', 404, 762, { size: 32, bg: 'rgba(212,73,63,0.96)' });
  else P.labelChip(ctx, 'SU PRESA: UN LAGARTO', 404, 762, { size: 28 });
}

// 6 · 21.45-26.95 · cómo se sabe: científicos, PNAS, 2019
function p6(ctx, t, lt) {
  fondoBosque(ctx, t, { luna: false });
  S.luciernagas(ctx, W, H, t, 10);

  // dos científicos de campo con linterna
  A.person(ctx, { x: 196, y: G + 40, s: 1.12, t, shirt: '#3f7a5e', pants: '#2e3a52', mood: 'shock', hairStyle: 'short', pose: 'point' });
  A.person(ctx, { x: 520, y: G + 40, s: 1.08, t, shirt: '#b2794a', pants: '#2e3a52', mood: 'smile', hairStyle: 'curly', hat: 'straw', flip: true });

  // haz de luz de la linterna hacia el suelo
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.moveTo(272, G - 86); ctx.lineTo(430, G + 60); ctx.lineTo(320, G + 70);
  ctx.closePath(); fs(ctx, '#ffe9a8', 0);
  ctx.restore();

  S.solenodonte(ctx, 372, G + 46, 0.92, t, { anda: true });

  if (lt > 1.2) {
    S.ficha(ctx, 360, 300, 580, ['CÓMO SE SABE', 'Casewell y otros, revista PNAS', 'Año 2019'], {});
  }
}

// 7 · 26.95-31.15 · setenta millones de años
function p7(ctx, t, lt) {
  S.cieloNoche(ctx, W, H, { top: '#1b1338', mid: '#2a1f52', bot: '#140d28' });
  S.estrellas(ctx, W, H, t, 70);

  S.lineaTiempo(ctx, 90, 630, 648, {
    marcas: [[90, 'antes', '#ffd84d'], [630, 'hoy', '#ffffff']],
  });
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 28px Poppins';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('HACE 70 MILLONES', 164, 706);
  ctx.fillText('HOY', 626, 706);

  const pop = Math.min(1, lt / 0.45);
  ctx.save();
  ctx.translate(360, 348);
  ctx.scale(0.7 + pop * 0.3, 0.7 + pop * 0.3);
  P.bigNumber(ctx, '70.000.000', 0, 0, 86, T.amar);
  ctx.restore();
  tituloDoble(ctx, 'DE AÑOS EN', 'SU PROPIO LINAJE', 462, 46);

  S.solenodonte(ctx, 376, 906, 1.1, t, {});
  if (lt > 2.2) P.labelChip(ctx, 'SE SEPARÓ DE LOS DEMÁS MAMÍFEROS', 360, 764, { size: 26, bg: 'rgba(109,51,214,0.95)' });
}

// 8 · 31.15-34.55 · ya estaba aquí con los dinosaurios
function p8(ctx, t, lt) {
  S.cieloNoche(ctx, W, H, { top: '#2a1436', mid: '#4a2244', bot: '#20122c' });
  S.estrellas(ctx, W, 420, t, 26);
  S.luna(ctx, 112, 198, 40);

  S.mogote(ctx, 180, G, 420, 300, '#2b1f3e');
  S.mogote(ctx, 560, G, 360, 240, '#241a34');

  // el dinosaurio, al fondo y enorme
  const ap = Math.min(1, lt / 0.6);
  ctx.save();
  ctx.globalAlpha = ap;
  S.dinoSilueta(ctx, 470, G, 1.45, 'rgba(22,12,40,0.9)');
  ctx.restore();

  S.suelo(ctx, W, H, G, {});
  S.helecho(ctx, 92, G + 50, 1.5, '#1b3b2a');
  S.helecho(ctx, 660, G + 60, 1.3, '#1b3b2a');

  // el solenodonte delante, pequeñito y vivo
  S.solenodonte(ctx, 240, G + 70, 1.15, t, { anda: true });

  if (lt > 1.1) tituloDoble(ctx, 'YA ESTABA AQUÍ', 'CON LOS DINOSAURIOS', 244, 50);
  P.vignette(ctx, W, H, 0.42);
}

// 9 · 34.55-39.5 · dónde sigue hoy
function p9(ctx, t, lt) {
  S.cieloNoche(ctx, W, H);
  S.estrellas(ctx, W, 560, t, 50);
  S.luna(ctx, 132, 200, 38);

  // mogotes de Los Haitises a la izquierda, sierra a la derecha
  S.mogote(ctx, 150, 640, 300, 250, '#2f5a46');
  S.mogote(ctx, 300, 640, 230, 180, '#28503c');
  P.mountain(ctx, 560, 640, 360, 250, '#2b3a5c');
  P.mountain(ctx, 680, 640, 280, 190, '#24314e');

  S.suelo(ctx, W, H, 640, {});
  S.helecho(ctx, 90, 700, 1.1, T.hojaOsc);
  S.luciernagas(ctx, W, H, t, 12);

  if (lt > 0.5) P.labelChip(ctx, 'LOS HAITISES', 196, 430, { size: 30, bg: 'rgba(47,107,74,0.96)' });
  if (lt > 2.4) P.labelChip(ctx, 'SIERRA DE BAHORUCO', 496, 352, { size: 28, bg: 'rgba(43,58,92,0.96)' });

  S.solenodonte(ctx, 400, 800, 1.6, t, { anda: true });
  if (lt > 3.6) P.labelChip(ctx, 'SIGUE AQUÍ, DE NOCHE', 360, 884, { size: 32, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
}

// 10 · 39.5-43.05 · la pregunta para comentar
function p10(ctx, t, lt) {
  fondoBosque(ctx, t);
  S.luciernagas(ctx, W, H, t, 14);
  S.solenodonte(ctx, 390, G + 30, 1.75, t, { boca: 'abierta' });
  S.helecho(ctx, 100, G + 60, 1.2, T.hojaOsc);
  tituloDoble(ctx, '¿SABÍAS LO', 'DEL VENENO?', 250, 58);
  if (lt > 1.9) P.labelChip(ctx, 'DILO EN LOS COMENTARIOS', 360, 404, { size: 30, bg: 'rgba(109,51,214,0.95)' });
}

// 11 · 43.05-fin · cierre
function p11(ctx, t, lt) {
  fondoBosque(ctx, t, { luna: false });
  S.luciernagas(ctx, W, H, t, 12);
  S.solenodonte(ctx, 360, G + 20, 1.6, t, { anda: true });
  tituloDoble(ctx, 'MÁNDASELO A QUIEN', 'DICE QUE AQUÍ', 236, 46);
  tituloDoble(ctx, 'NO PASA NADA', null, 338, 46);
  if (lt > 2.1) P.labelChip(ctx, 'SÍGUEME PARA MÁS DATOS REALES', 360, 436, { size: 28, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
}

const SHOTS = [
  { a: 0.0, b: 5.25, f: p1 },
  { a: 5.25, b: 9.1, f: p2 },
  { a: 9.1, b: 13.95, f: p3 },
  { a: 13.95, b: 17.55, f: p4 },
  { a: 17.55, b: 21.45, f: p5 },
  { a: 21.45, b: 26.95, f: p6 },
  { a: 26.95, b: 31.15, f: p7 },
  { a: 31.15, b: 34.55, f: p8 },
  { a: 34.55, b: 39.5, f: p9 },
  { a: 39.5, b: 43.05, f: p10 },
  { a: 43.05, b: 99, f: p11 },
];

module.exports = { SHOTS, W, H, G };
