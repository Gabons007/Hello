'use strict';
// Dato curioso 28/12/2026 — el Lago Enriquillo: cocodrilos americanos a unos
// cuarenta metros bajo el nivel del mar, en agua mas salada que el oceano.
// Planos propios del dia (no se reutilizan los de la saga ni los de otros datos).
const A = require('./art.js');
const P = require('./props.js');
const E = require('./props_enriquillo.js');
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

// ------------------------------------------------------- fondo base del lago
function orillaLago(ctx, t, opt = {}) {
  E.cieloSeco(ctx, W, H, opt.noche ? 'noche' : 'tarde');
  E.solCalor(ctx, opt.solX || 556, 238, 54, t);
  // sierra del fondo (Bahoruco / Neiba)
  P.mountain(ctx, 150, 626, 420, 220, '#6c5a86');
  P.mountain(ctx, 470, 626, 480, 258, '#574572');
  P.mountain(ctx, -40, 626, 360, 170, '#7a6894');
  // agua del lago
  E.aguaLago(ctx, 0, 626, W, G + 26, t, {});
  E.vapor(ctx, W, 636, t, 6);
  // orilla salada en primer plano
  ctx.beginPath();
  ctx.moveTo(0, G + 10); ctx.lineTo(W, G - 6); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  A.fs(ctx, E.T.tierra, 6);
  E.costraSal(ctx, 0, G - 10, W, t);
  // bosque seco
  E.cactus(ctx, 92, G + 86, 0.92);
  E.arbustoSeco(ctx, 226, G + 70, 0.88);
  if (!opt.sinCactusDer) E.cactus(ctx, 622, G + 104, 1.0);
}

// linea discontinua del nivel del mar, por encima de la cabeza
function lineaNivelMar(ctx, y, k, texto) {
  ctx.save();
  ctx.globalAlpha = k;
  ctx.setLineDash([18, 13]); ctx.lineWidth = 6; ctx.strokeStyle = '#ffd84d';
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  ctx.setLineDash([]);
  if (texto) P.labelChip(ctx, texto, W / 2, y - 42, { size: 30, bg: 'rgba(28,16,48,0.9)', border: '#ffd84d' });
  ctx.restore();
}

// --------------------------------------------- 1. el gancho (0.00 - 5.30)
function gancho(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.09, W / 2, G - 40);
  orillaLago(ctx, t);
  // el banista, de espaldas, un pie en el agua
  A.person(ctx, {
    x: 318, y: G + 54, s: 1.5, t,
    shirt: '#e4e9ef', pants: '#2f6e8c', skin: C.skin[1],
    pose: 'stand', mood: lt > 2.4 ? 'surprised' : 'calm', hairStyle: 'curly',
  });
  // ondas donde pisa
  ctx.save();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 3; i++) {
    const r = 26 + i * 24 + (t * 26 % 24);
    ctx.globalAlpha = 0.5 - i * 0.14;
    ctx.beginPath(); ctx.ellipse(318, G + 58, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  // la flecha de profundidad baja desde el nivel del mar hasta el agua
  const k = ease(clamp((lt - 1.5) / 1.6, 0, 1));
  const yMar = 352;
  if (k > 0.02) {
    const yEnd = yMar + (G + 30 - yMar) * k;
    ctx.save();
    ctx.lineWidth = 7; ctx.strokeStyle = '#ffd84d'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(596, yMar + 8); ctx.lineTo(596, yEnd); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(582, yEnd - 18); ctx.lineTo(596, yEnd); ctx.lineTo(610, yEnd - 18); ctx.stroke();
    ctx.restore();
  }
  P.vignette(ctx, W, H, 0.4);
  ctx.restore();
  lineaNivelMar(ctx, 352, fadeIn(lt - 0.9, 0.6), 'nivel del mar');
  if (lt > 2.9) {
    ctx.globalAlpha = fadeIn(lt - 2.9, 0.5);
    P.labelChip(ctx, '40 metros más abajo', W / 2, 470, { size: 32, bg: 'rgba(109,51,214,0.92)' });
    ctx.globalAlpha = 1;
  }
}

// ----------------------------- 2. mas salada que el oceano (5.30 - 8.70)
function salada(ctx, t, lt, d) {
  E.cieloSeco(ctx, W, H, 'tarde');
  E.solCalor(ctx, 150, 232, 46, t);
  E.aguaLago(ctx, 0, 470, W, H, t, {});
  E.vapor(ctx, W, 482, t, 8);
  // flota de espaldas: el agua salada lo sostiene
  const bob = Math.sin(t * 1.1) * 7;
  ctx.save();
  ctx.translate(560, 690 + bob);
  ctx.rotate(-Math.PI / 2);
  A.person(ctx, {
    x: 0, y: 0, s: 1.3, t,
    shirt: '#e4e9ef', pants: '#2f6e8c', skin: C.skin[1],
    pose: 'stand', mood: 'calm', hairStyle: 'curly',
  });
  ctx.restore();
  // el agua le tapa media figura
  ctx.save();
  ctx.fillStyle = 'rgba(43,143,168,0.72)';
  ctx.fillRect(0, 700 + bob, W, H - 700);
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const y = 714 + bob + i * 26;
    ctx.globalAlpha = 0.5 - i * 0.1;
    ctx.beginPath(); ctx.moveTo(110 + i * 46, y); ctx.lineTo(300 + i * 46, y); ctx.stroke();
  }
  ctx.restore();
  // cristales de sal en primer plano
  const k = fadeIn(lt - 0.8, 0.7);
  ctx.globalAlpha = k;
  E.cristalSal(ctx, 110, 906, 1.6, t);
  E.cristalSal(ctx, 236, 948, 1.2, t + 1);
  E.cristalSal(ctx, 596, 912, 1.4, t + 2);
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.38);
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'Más salada que el océano', W / 2, 380, { size: 32 });
  ctx.globalAlpha = 1;
}

// ------------------------------- 3. y con cocodrilos (8.70 - 10.60)
function revelacion(ctx, t, lt, d) {
  E.cieloSeco(ctx, W, H, 'tarde');
  E.aguaLago(ctx, 0, 470, W, H, t, {});
  const bob = Math.sin(t * 1.4) * 5;
  // hombros y cabeza del bañista, el resto bajo el agua
  ctx.save();
  ctx.translate(250, bob);
  ctx.beginPath(); A.rr(ctx, -84, 714, 168, 210, 54); A.fs(ctx, '#e4e9ef', 6);
  A.head(ctx, { x: 0, y: 636, s: 1.9, skin: C.skin[1], mood: 'scared', hairStyle: 'curly' });
  ctx.restore();
  // el agua por delante
  ctx.save();
  ctx.fillStyle = 'rgba(43,143,168,0.78)';
  ctx.fillRect(0, 792 + bob, W, H - 792);
  ctx.restore();
  // los ojos que se acercan
  const av = ease(clamp(lt / 1.3, 0, 1));
  E.ojosAgua(ctx, 652 - av * 120, 700, 1.4 + av * 0.5, t, { estela: true });
  P.vignette(ctx, W, H, 0.5);
  ctx.globalAlpha = fadeIn(lt, 0.3);
  P.labelChip(ctx, 'Y con cocodrilos', W / 2, 380, { size: 34, bg: 'rgba(170,45,38,0.92)' });
  ctx.globalAlpha = 1;
}

// -------------------------------------- 4. donde esta (10.60 - 14.70)
function mapa(ctx, t, lt, d) {
  E.cieloSeco(ctx, W, H, 'noche');
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.08, 300, 640);
  P.hispaniola(ctx, W / 2, 648, 1.58, { col: '#5ea37a' });
  // la frontera, marcada
  ctx.save();
  ctx.setLineDash([12, 9]); ctx.lineWidth = 5; ctx.strokeStyle = '#1c1030';
  ctx.beginPath(); ctx.moveTo(243, 585); ctx.lineTo(262, 648); ctx.lineTo(237, 714); ctx.stroke();
  ctx.restore();
  // el lago, dentro de la isla, al suroeste
  A.ell(ctx, 300, 676, 60, 16, E.T.agua, 5);
  P.pin(ctx, 300, 660, 1.25, t, C.red);
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'Lago Enriquillo', W / 2, 412, { size: 36, bg: 'rgba(109,51,214,0.94)' });
  ctx.globalAlpha = 1;
  if (lt > 1.9) {
    ctx.globalAlpha = fadeIn(lt - 1.9, 0.5);
    P.labelChip(ctx, 'Suroeste · frontera con Haití', W / 2, 848, { size: 30 });
    ctx.globalAlpha = 1;
  }
  P.vignette(ctx, W, H, 0.42);
}

// ------------------------- 5. de quien es el nombre (14.70 - 20.00)
function elCacique(ctx, t, lt, d) {
  E.cieloSeco(ctx, W, H, 'noche');
  P.mountain(ctx, 150, 700, 460, 300, '#4b3b6c');
  P.mountain(ctx, 520, 700, 420, 250, '#3d2f5c');
  P.fog(ctx, W, H, t, 0.1);
  ctx.beginPath();
  ctx.moveTo(0, 690); ctx.lineTo(W, 704); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  A.fs(ctx, '#55406f', 0);
  // soldados espanoles, abajo, de espaldas al espectador
  const av = ease(clamp((lt - 1.6) / 2.2, 0, 1));
  E.soldadoEsp(ctx, 120 + av * 26, 1010, 1.1);
  E.soldadoEsp(ctx, 232 + av * 18, 1046, 0.95);
  // el cacique, arriba en el monte
  E.cacique(ctx, 452, 834, 1.3, t, { mood: 'calm' });
  P.vignette(ctx, W, H, 0.48);
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'El cacique Enriquillo', W / 2, 300, { size: 34, bg: 'rgba(109,51,214,0.94)' });
  ctx.globalAlpha = 1;
  if (lt > 2.6) {
    ctx.globalAlpha = fadeIn(lt - 2.6, 0.5);
    P.labelChip(ctx, 'Montañas del Bahoruco', W / 2, 382, { size: 30 });
    ctx.globalAlpha = 1;
  }
}

// ------------------------------------- 6. los anos (20.00 - 23.80)
function anios(ctx, t, lt, d) {
  E.cieloSeco(ctx, W, H, 'noche');
  P.mountain(ctx, 200, 820, 520, 300, '#43345f');
  P.mountain(ctx, 540, 820, 420, 230, '#372a50');
  P.fog(ctx, W, H, t, 0.12);
  E.cacique(ctx, 360, 868, 1.0, t, { mood: 'calm' });
  const k1 = fadeIn(lt, 0.45), k2 = fadeIn(lt - 1.3, 0.45);
  ctx.globalAlpha = k1; P.bigNumber(ctx, '1519', 214, 402, 100, '#ffd84d'); ctx.globalAlpha = 1;
  if (k2 > 0.02) {
    ctx.save(); ctx.globalAlpha = k2;
    ctx.lineWidth = 8; ctx.strokeStyle = '#ffd84d'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(286, 450); ctx.lineTo(430, 492); ctx.stroke();
    P.bigNumber(ctx, '1533', 508, 520, 100, '#ffd84d');
    ctx.restore();
  }
  P.vignette(ctx, W, H, 0.5);
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'Alzado contra los españoles', W / 2, 296, { size: 30 });
  ctx.globalAlpha = 1;
}

// --------------------- 7. la unica poblacion silvestre (23.80 - 28.20)
function cocodrilos(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.06, 1.0, 360, 700);
  orillaLago(ctx, t, { solX: 140, sinCactusDer: true });
  E.cocodrilo(ctx, 262, 836, 1.2, t, { boca: lt > 2.2 });
  E.cocodrilo(ctx, 470, 946, 0.78, t + 1.4, { flip: true });
  E.ojosAgua(ctx, 544, 692, 1.0, t);
  P.vignette(ctx, W, H, 0.4);
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'Cocodrilo americano', W / 2, 300, { size: 34, bg: 'rgba(109,51,214,0.94)' });
  ctx.globalAlpha = 1;
  if (lt > 1.7) {
    ctx.globalAlpha = fadeIn(lt - 1.7, 0.5);
    P.labelChip(ctx, 'Única población silvestre del país', W / 2, 382, { size: 29 });
    ctx.globalAlpha = 1;
  }
}

// ------------------------------- 8. el sol y la sal (28.20 - 32.20)
function laSal(ctx, t, lt, d) {
  E.cieloSeco(ctx, W, H, 'tarde');
  E.solCalor(ctx, 360, 300, 66, t);
  E.aguaLago(ctx, 0, 620, W, 800, t, {});
  E.vapor(ctx, W, 626, t, 9);
  ctx.beginPath();
  ctx.moveTo(0, 792); ctx.lineTo(W, 800); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  A.fs(ctx, E.T.tierra, 6);
  E.costraSal(ctx, 0, 790, W, t);
  const k = fadeIn(lt - 0.9, 0.8);
  ctx.globalAlpha = k;
  E.cristalSal(ctx, 140, 906, 1.7, t);
  E.cristalSal(ctx, 300, 942, 1.3, t + 1);
  E.cristalSal(ctx, 470, 902, 1.5, t + 2);
  E.cristalSal(ctx, 620, 940, 1.2, t + 3);
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.38);
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'Sin salida al mar', W / 2, 470, { size: 32, bg: 'rgba(28,16,48,0.9)' });
  ctx.globalAlpha = 1;
  if (lt > 2.0) {
    ctx.globalAlpha = fadeIn(lt - 2.0, 0.5);
    P.labelChip(ctx, 'El agua se evapora, la sal se queda', W / 2, 552, { size: 27 });
    ctx.globalAlpha = 1;
  }
}

// ------------------------------ 9. como se sabe (32.20 - 36.70)
function comoSeSabe(ctx, t, lt, d) {
  E.cieloSeco(ctx, W, H, 'noche');
  P.fog(ctx, W, H, t, 0.1);
  ctx.globalAlpha = fadeIn(lt, 0.35);
  P.labelChip(ctx, 'Cómo se sabe', W / 2, 330, { size: 34, bg: 'rgba(109,51,214,0.94)' });
  ctx.globalAlpha = 1;
  const k1 = fadeIn(lt - 0.5, 0.5), k2 = fadeIn(lt - 1.7, 0.5);
  ctx.save(); ctx.globalAlpha = k1;
  E.fichaFuente(ctx, W / 2, 530, 600, ['Ministerio de Medio Ambiente', 'República Dominicana']);
  ctx.restore();
  if (k2 > 0.02) {
    ctx.save(); ctx.globalAlpha = k2;
    E.fichaFuente(ctx, W / 2, 770, 600, ['Estudio científico', 'Wright y otros, 2015']);
    ctx.restore();
  }
  P.vignette(ctx, W, H, 0.4);
}

// ---------------------------- 10. su nombre hoy (36.70 - 39.10)
function nombreHoy(ctx, t, lt, d) {
  E.cieloSeco(ctx, W, H, 'noche');
  P.hispaniola(ctx, W / 2, 648, 1.58, { col: '#5ea37a' });
  A.ell(ctx, 300, 676, 60, 16, E.T.agua, 5);
  P.pin(ctx, 300, 660, 1.25, t, C.red);
  ctx.globalAlpha = fadeIn(lt, 0.35);
  P.labelChip(ctx, 'Su nombre sigue en el mapa', W / 2, 412, { size: 31 });
  P.labelChip(ctx, 'Enriquillo', 300, 830, { size: 32, bg: 'rgba(109,51,214,0.94)' });
  ctx.globalAlpha = 1;
  P.vignette(ctx, W, H, 0.42);
}

// --------------------------------------- 11. cierre (39.10 - fin)
function cierre(ctx, t, lt, d) {
  orillaLago(ctx, t, { solX: 152 });
  A.person(ctx, {
    x: 300, y: G + 60, s: 1.52, t,
    shirt: '#e4e9ef', pants: '#2f6e8c', skin: C.skin[1],
    pose: 'stand', mood: 'calm', hairStyle: 'curly',
  });
  E.ojosAgua(ctx, 556, 706, 1.1, t);
  P.vignette(ctx, W, H, 0.44);
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, '¿Te meterías?', W / 2, 420, { size: 36, bg: 'rgba(109,51,214,0.94)' });
  ctx.globalAlpha = 1;
}

const SHOTS = [
  { a: 0.00, b: 5.30, f: gancho },
  { a: 5.30, b: 8.70, f: salada },
  { a: 8.70, b: 10.60, f: revelacion },
  { a: 10.60, b: 14.70, f: mapa },
  { a: 14.70, b: 20.00, f: elCacique },
  { a: 20.00, b: 23.80, f: anios },
  { a: 23.80, b: 28.20, f: cocodrilos },
  { a: 28.20, b: 32.20, f: laSal },
  { a: 32.20, b: 36.70, f: comoSeSabe },
  { a: 36.70, b: 39.10, f: nombreHoy },
  { a: 39.10, b: 47.00, f: cierre },
];

module.exports = { SHOTS, W, H, G };
