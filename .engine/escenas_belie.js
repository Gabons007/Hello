'use strict';
// Dato curioso 26/12/2026 — El ron de Belie Belcan: por que a San Miguel se le
// sirve ron dorado y no blanco. Planos propios de este video.
const A = require('./art.js');
const P = require('./props.js');
const K = require('./props_congos.js');
const D = require('./props_belie.js');
const { C } = A;
const E = K.E, B = D.B;

const W = 720, H = 1280, G = 793;      // G = linea de suelo (62% de la altura)
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function pushIn(ctx, lt, dur, from, to, cx, cy) {
  const k = from + (to - from) * ease(lt / Math.max(dur, 0.01));
  const X = cx == null ? W / 2 : cx, Y = cy == null ? H * 0.42 : cy;
  ctx.translate(X, Y); ctx.scale(k, k); ctx.translate(-X, -Y);
}

// ------------------------------------------------------------- fondos
function patioNoche(ctx, t, opt = {}) {
  K.cieloNoche(ctx, W, H, t, { top: '#1b1240', mid: '#2e1f5e', bot: '#4a3168' });
  K.luna(ctx, opt.lunaX || 606, 206, 48);
  K.loma(ctx, 110, G + 6, 520, 170, '#241b50');
  K.loma(ctx, 600, G + 6, 480, 140, '#1e1748');
  if (opt.bohio !== false) K.bohio(ctx, 626, G - 6, 0.82, { luz: true });
  K.platano(ctx, 54, G + 12, 0.92, t, true);
  K.suelo(ctx, W, H, G, '#43304e', '#271c39');
  K.luzAmbiente(ctx, W, H, opt.luzX || 360, G - 220, 460, opt.luz || 'rgba(255,176,86,0.26)');
}

function fondoLiso(ctx, t) {
  K.cieloNoche(ctx, W, H, t, { top: '#140e36', mid: '#1f1550', bot: '#2b1d5e' });
  K.suelo(ctx, W, H, G, '#3a2a4a', '#241a36');
  K.luzAmbiente(ctx, W, H, 360, G - 180, 420, 'rgba(255,186,96,0.2)');
}

// altar base, reutilizado en varios planos con distinto contenido
function altar(ctx, x, t, opt = {}) {
  D.mesaAltar(ctx, x, G + 4, opt.s || 1, {});
  const top = G + 4 - 118 * (opt.s || 1);
  return top;
}

// ------------------------------------------------- 1. el gancho (0.00)
function gancho(ctx, t, lt, d) {
  patioNoche(ctx, t, { luzX: 470 });
  K.niebla(ctx, W, H, t, 0.1);
  ctx.save(); ctx.translate(0, -54); pushIn(ctx, lt, d, 1.1, 1.2, 380, 620);
  const top = altar(ctx, 486, t, { s: 0.86 });
  D.velon(ctx, 410, top + 2, 0.82, t, B.verde);
  D.velon(ctx, 560, top + 2, 0.82, t, B.rojo);
  // el que llega con la botella equivocada
  A.person(ctx, { x: 176, y: G + 6, s: 1.0, t, skin: C.skin[2], shirt: '#e9e1cd',
                  pants: '#3c3360', shoe: '#5a4028', hair: '#17101f', hairStyle: 'curly',
                  mood: 'shock', pose: 'up' });
  D.botella(ctx, 268, 556, 1.2, { tipo: 'blanco' });
  const k = ease(clamp((lt - 1.5) / 0.5, 0, 1));
  if (k > 0.02) { ctx.save(); ctx.globalAlpha = k; D.cruzNo(ctx, 268, 486, 1.35 * k); ctx.restore(); }
  ctx.restore();
  K.vineta(ctx, W, H, 0.52);
}

// ------------------------------- 2. la respuesta: tiene que ser dorado (4.76)
function respuestaDorado(ctx, t, lt, d) {
  fondoLiso(ctx, t);
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.12, 360, 600);
  const top = altar(ctx, 360, t, { s: 1.0 });
  D.botella(ctx, 258, top + 2, 1.26, { tipo: 'dorado' });
  D.botella(ctx, 470, top + 2, 1.26, { tipo: 'blanco' });
  D.checkSi(ctx, 258, 452, 1.15);
  const k = ease(clamp((lt - 1.9) / 0.5, 0, 1));
  if (k > 0.02) { ctx.save(); ctx.globalAlpha = k; D.cruzNo(ctx, 470, 452, 1.15); ctx.restore(); }
  ctx.restore();
  K.etiqueta(ctx, 'RON DORADO', 250, 372, { size: 30 });
  if (k > 0.02) { ctx.save(); ctx.globalAlpha = k; K.etiqueta(ctx, 'RON BLANCO', 478, 372, { size: 30, col: '#ffffff' }); ctx.restore(); }
  K.vineta(ctx, W, H, 0.48);
}

// ------------------------------------------- 3. donde pasa esto (9.56)
function mapaCampos(ctx, t, lt, d) {
  K.cieloNoche(ctx, W, H, t, { top: '#11163a', mid: '#1b2a5c', bot: '#24406e' });
  const k = 1 + 0.06 * ease(clamp(lt / d, 0, 1));
  ctx.save(); ctx.translate(360, 600); ctx.scale(k, k); ctx.translate(-360, -600);
  K.islaConPin(ctx, 360, 580, 1.6, t);
  ctx.restore();
  K.etiqueta(ctx, 'SANTO DOMINGO', 408, 332, { size: 36, to: [497, 568] });
  K.etiqueta(ctx, 'y sus campos', 360, 778, { size: 30, col: '#ffffff' });
  K.vineta(ctx, W, H, 0.45);
}

// ------------------------------------ 4. el vudu dominicano (12.96)
function vuduVivo(ctx, t, lt, d) {
  patioNoche(ctx, t, { lunaX: 128, luzX: 360 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 600);
  const top = altar(ctx, 360, t, { s: 1.04 });
  D.estampa(ctx, 360, top + 2, 0.74, { texto: 'SAN MIGUEL' });
  D.velon(ctx, 222, top + 2, 0.9, t, B.verde);
  D.velon(ctx, 498, top + 2, 0.9, t, B.rojo);
  ctx.restore();
  K.etiqueta(ctx, 'VUDÚ DOMINICANO', 360, 236, { size: 36 });
  K.etiqueta(ctx, 'una religión viva', 360, 302, { size: 28, col: '#ffffff' });
  K.vineta(ctx, W, H, 0.46);
}

// ---------------------------- 5. santos catolicos + espiritus (15.57)
function sincretismo(ctx, t, lt, d) {
  fondoLiso(ctx, t);
  D.puenteAfrica(ctx, 360, 466, 1.18, t);
  const a1 = ease(clamp(lt / 0.6, 0, 1));
  const a2 = ease(clamp((lt - 1.1) / 0.5, 0, 1));
  ctx.save(); ctx.globalAlpha = a1;
  D.panel(ctx, 194, 712, 272, 150);
  D.estampa(ctx, 194, 776, 0.42, { pie: false });
  K.etiqueta(ctx, 'SANTOS CATÓLICOS', 194, 652, { size: 25 });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a2;
  D.panel(ctx, 528, 712, 272, 150);
  K.espiritu(ctx, { x: 528, y: 778, s: 0.66, t, alpha: 0.72, hairStyle: 'curly' });
  K.etiqueta(ctx, 'ESPÍRITUS DE ÁFRICA', 528, 652, { size: 25 });
  ctx.restore();
  K.vineta(ctx, W, H, 0.45);
}

// ------------------------------------------ 6. se llaman misterios (20.99)
function misterios(ctx, t, lt, d) {
  patioNoche(ctx, t, { lunaX: 596, bohio: false, luzX: 360, luz: 'rgba(170,140,255,0.22)' });
  K.niebla(ctx, W, H, t, 0.12);
  K.luzAmbiente(ctx, W, H, 360, 560, 320, 'rgba(255,214,120,0.26)');
  K.espiritu(ctx, { x: 196, y: G - 16, s: 1.0, t: t + 1.2, alpha: 0.62, hairStyle: 'bob' });
  K.espiritu(ctx, { x: 360, y: G + 4, s: 1.18, t, alpha: 0.72, hairStyle: 'curly' });
  K.espiritu(ctx, { x: 532, y: G - 28, s: 0.92, t: t + 2.4, alpha: 0.56 });
  K.etiqueta(ctx, 'MISTERIOS', 360, 238, { size: 40, to: [360, 486] });
  const k = ease(clamp((lt - 2.6) / 0.6, 0, 1));
  if (k > 0.02) {
    ctx.save(); ctx.globalAlpha = k;
    K.etiqueta(ctx, 'cada santo apadrina a uno', 360, 318, { size: 27, col: '#ffffff' });
    ctx.restore();
  }
  K.vineta(ctx, W, H, 0.5);
}

// ------------------------- 7. San Miguel apadrina a Belie Belcan (26.55)
function sanMiguelBelie(ctx, t, lt, d) {
  fondoLiso(ctx, t);
  K.luzAmbiente(ctx, W, H, 360, 520, 340, 'rgba(255,214,130,0.3)');
  ctx.save(); pushIn(ctx, lt, d, 1.02, 1.1, 360, 560);
  D.estampa(ctx, 360, 676, 1.04, { pie: false });
  ctx.restore();
  K.etiqueta(ctx, 'SAN MIGUEL ARCÁNGEL', 360, 240, { size: 32 });
  const k = ease(clamp((lt - 0.5) / 0.45, 0, 1));
  if (k > 0.02) {
    ctx.save(); ctx.globalAlpha = k;
    K.etiqueta(ctx, 'apadrina a BELIÉ BELCÁN', 360, 782, { size: 31, col: '#ffffff' });
    ctx.restore();
  }
  K.vineta(ctx, W, H, 0.46);
}

// --------------------------------------- 8. como se le sirve (30.00)
function comoSeSirve(ctx, t, lt, d) {
  patioNoche(ctx, t, { lunaX: 150, luzX: 360 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 620);
  altar(ctx, 360, t, { s: 1.0 });
  ctx.restore();
  K.etiqueta(ctx, '¿CÓMO SE LE SIRVE?', 360, 258, { size: 38 });
  K.vineta(ctx, W, H, 0.5);
}

// ------------------------------------------- 9. la ofrenda (32.29)
function laOfrenda(ctx, t, lt, d) {
  patioNoche(ctx, t, { lunaX: 128, luzX: 360, luz: 'rgba(255,176,86,0.3)' });
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.0, 360, 600);
  const top = altar(ctx, 360, t, { s: 1.08 });
  D.tabaco(ctx, 198, top - 6, 0.82, t, {});
  D.velon(ctx, 318, top + 2, 0.94, t, B.verde);
  D.velon(ctx, 404, top + 2, 0.94, t, B.rojo);
  D.botella(ctx, 524, top + 2, 1.04, { tipo: 'dorado' });
  ctx.restore();
  const et = [['TABACO', 196, 0.0], ['VERDE Y ROJO', 360, 0.9], ['RON', 540, 1.8]];
  for (const [txt, x, delay] of et) {
    const a = ease(clamp((lt - delay) / 0.45, 0, 1));
    if (a <= 0.02) continue;
    ctx.save(); ctx.globalAlpha = a;
    K.etiqueta(ctx, txt, clamp(x, 112, 608), 252 + (x === 360 ? 72 : 0), { size: 27 });
    ctx.restore();
  }
  K.vineta(ctx, W, H, 0.46);
}

// -------------------------------------------- 10. pero dorado (37.02)
function peroDorado(ctx, t, lt, d) {
  fondoLiso(ctx, t);
  K.luzAmbiente(ctx, W, H, 330, 600, 340, 'rgba(255,186,96,0.28)');
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.16, 330, 620);
  const top = altar(ctx, 360, t, { s: 1.0 });
  // la botella dorada sirviendo
  ctx.save(); ctx.translate(268, top - 104); ctx.rotate(0.95);
  D.botella(ctx, 0, 0, 1.0, { tipo: 'dorado' });
  ctx.restore();
  D.chorro(ctx, 322, top - 112, top - 58, 11);
  D.vaso(ctx, 330, top + 2, 1.1, Math.min(0.85, 0.25 + lt * 0.2));
  // la blanca, apartada
  ctx.save(); ctx.globalAlpha = 0.85;
  D.botella(ctx, 540, top + 2, 0.86, { tipo: 'blanco' });
  ctx.restore();
  D.cruzNo(ctx, 540, top - 62, 0.9);
  ctx.restore();
  K.etiqueta(ctx, 'DORADO', 282, 250, { size: 34 });
  K.vineta(ctx, W, H, 0.47);
}

// ----------------------------------- 11. ningun tambor sin vela (40.20)
function tamborYVela(ctx, t, lt, d) {
  patioNoche(ctx, t, { lunaX: 612, luzX: 300, luz: 'rgba(255,176,86,0.3)' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 320, 640);
  K.tocador(ctx, { x: 268, y: G + 6, s: 1.1, t, rate: 6.6, skin: C.skin[3],
                   shirt: '#efe7d4', lado: 'der', mood: 'calm' });
  // la vela, en el suelo, al lado del tambor
  D.velon(ctx, 560, G + 4, 1.0, t, B.rojo);
  ctx.restore();
  K.etiqueta(ctx, 'SIN VELA, NO SE TOCA', 360, 250, { size: 32 });
  K.vineta(ctx, W, H, 0.48);
}

// -------------------------------- 12. esto no salio en la prensa (44.92)
function noSalioEnPrensa(ctx, t, lt, d) {
  fondoLiso(ctx, t);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 600);
  D.periodicoNo(ctx, 360, 700, 1.25, t);
  ctx.restore();
  K.etiqueta(ctx, 'NO SALIÓ EN LA PRENSA', 360, 268, { size: 32 });
  K.vineta(ctx, W, H, 0.46);
}

// ------------------------------- 13. dos trabajos de campo (48.90)
function dosInvestigadores(ctx, t, lt, d) {
  fondoLiso(ctx, t);
  K.tarjetaFuente(ctx, 360, 620, 584, [
    ['LO RECOGIERON EN EL CAMPO', 31, '#ffd84d'],
    ['Apodaca-Valdez · 2012', 31],
    ['Castillo de Macedo · 2019', 31],
  ]);
  K.etiqueta(ctx, 'TRADICIÓN DOCUMENTADA', 360, 318, { size: 29, col: '#ffffff' });
  K.vineta(ctx, W, H, 0.44);
}

// ------------------------------------- 14. cada 29 de septiembre (51.82)
function calendario29(ctx, t, lt, d) {
  patioNoche(ctx, t, { lunaX: 140, luzX: 360 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 600);
  D.calendario(ctx, 360, 756, 1.16, '29', 'SEPTIEMBRE');
  ctx.restore();
  K.etiqueta(ctx, 'SU DÍA', 360, 262, { size: 36 });
  K.vineta(ctx, W, H, 0.46);
}

// ------------------------------------ 15. los altares se llenan (54.94)
function altaresLlenos(ctx, t, lt, d) {
  patioNoche(ctx, t, { lunaX: 96, luzX: 360, luz: 'rgba(255,176,86,0.34)' });
  ctx.save(); pushIn(ctx, lt, d, 1.1, 1.0, 360, 620);
  const top = altar(ctx, 360, t, { s: 1.12 });
  D.velon(ctx, 206, top + 2, 0.9, t, B.verde);
  D.velon(ctx, 286, top + 2, 0.9, t + 0.7, B.rojo);
  D.botella(ctx, 372, top + 2, 1.0, { tipo: 'dorado' });
  D.velon(ctx, 452, top + 2, 0.9, t + 1.4, B.verde);
  D.tabaco(ctx, 536, top - 6, 0.78, t, {});
  A.person(ctx, { x: 128, y: G + 10, s: 0.86, t, skin: C.skin[2], shirt: '#e3d9c2',
                  pants: '#3c3360', shoe: '#5a4028', hair: '#17101f', hairStyle: 'bob',
                  mood: 'smile', pose: 'stand' });
  A.person(ctx, { x: 606, y: G + 14, s: 0.84, t: t + 1.1, skin: C.skin[3], shirt: '#d9ccae',
                  pants: '#2f2a4e', shoe: '#5a4028', hair: '#17101f', hairStyle: 'curly',
                  mood: 'smile', pose: 'stand' });
  ctx.restore();
  K.etiqueta(ctx, 'TABACO, VELAS Y RON', 360, 244, { size: 30 });
  K.vineta(ctx, W, H, 0.44);
}

// -------------------------------- 16. ellos dicen misterios (58.65)
function ellosDicenMisterios(ctx, t, lt, d) {
  patioNoche(ctx, t, { lunaX: 586, luzX: 300 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 330, 640);
  A.person(ctx, { x: 268, y: G + 8, s: 1.14, t, skin: C.skin[2], shirt: '#efe7d4',
                  pants: '#3c3360', shoe: '#5a4028', hair: '#17101f', hairStyle: 'curly',
                  mood: 'talk', pose: 'point' });
  D.velon(ctx, 568, G + 4, 0.96, t, B.verde);
  ctx.restore();
  K.etiqueta(ctx, 'ELLOS DICEN: MISTERIOS', 360, 250, { size: 31 });
  const k = ease(clamp((lt - 1.3) / 0.5, 0, 1));
  if (k > 0.02) {
    ctx.save(); ctx.globalAlpha = k;
    K.etiqueta(ctx, 'no “vudú”', 360, 322, { size: 28, col: '#ffffff' });
    ctx.restore();
  }
  K.vineta(ctx, W, H, 0.48);
}

// --------------------------------------- 17. la pregunta final (62.75)
function preguntaFinal(ctx, t, lt, d) {
  fondoLiso(ctx, t);
  K.luzAmbiente(ctx, W, H, 360, 600, 340, 'rgba(255,186,96,0.26)');
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 620);
  const top = altar(ctx, 360, t, { s: 1.0 });
  D.botella(ctx, 272, top + 2, 1.2, { tipo: 'dorado' });
  D.botella(ctx, 452, top + 2, 1.2, { tipo: 'blanco' });
  ctx.restore();
  K.etiqueta(ctx, '¿CON QUÉ RON LLEGARÍAS?', 360, 256, { size: 31 });
  K.vineta(ctx, W, H, 0.46);
}

// ------------------------------------------------- 18. cierre (66.25)
function cierre(ctx, t, lt, d) {
  patioNoche(ctx, t, { lunaX: 108, luzX: 420, luz: 'rgba(255,176,86,0.32)' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 420, 660);
  K.tocador(ctx, { x: 430, y: G + 12, s: 1.06, t, rate: 6.4, skin: C.skin[3],
                   shirt: '#f0e8d6', mood: 'smile' });
  D.velon(ctx, 148, G + 6, 0.94, t, B.rojo);
  ctx.restore();
  const chips = [['COMENTA', 0.0], ['COMPÁRTELO', 0.9], ['SÍGUEME', 1.8]];
  for (let i = 0; i < chips.length; i++) {
    const [txt, delay] = chips[i];
    const a = ease(clamp((lt - delay) / 0.45, 0, 1));
    if (a <= 0.01) continue;
    ctx.save(); ctx.globalAlpha = a;
    K.etiqueta(ctx, txt, 360, 232 + i * 74, { size: 32 });
    ctx.restore();
  }
  K.vineta(ctx, W, H, 0.44);
}

// --------------------------------------------------------- montaje
const ALIGN = JSON.parse(require('fs').readFileSync(process.env.ALIGN || 'align.json', 'utf8'));
const segs = ALIGN.segs;
const sS = (i) => segs[Math.min(i, segs.length - 1)].s;

// [inicio, plano]. Los cortes caen en el arranque de frase; dos planos
// parten una frase larga por el silencio interno de la onda.
const PLAN = [
  [0,            gancho],
  [sS(1),        respuestaDorado],
  [sS(2),        mapaCampos],
  [sS(3),        vuduVivo],
  [15.57,        sincretismo],
  [sS(4),        misterios],
  [sS(5),        sanMiguelBelie],
  [sS(6),        comoSeSirve],
  [sS(7),        laOfrenda],
  [sS(8),        peroDorado],
  [sS(9),        tamborYVela],
  [sS(10),       noSalioEnPrensa],
  [48.90,        dosInvestigadores],
  [sS(11),       calendario29],
  [54.94,        altaresLlenos],
  [sS(12),       ellosDicenMisterios],
  [sS(13),       preguntaFinal],
  [sS(14),       cierre],
];

const SHOTS = PLAN.map(([a, f], k) => {
  const next = PLAN[k + 1];
  const aa = k === 0 ? 0 : a - 0.12;
  const bb = next ? next[0] - 0.12 : Math.max(ALIGN.dur, segs[segs.length - 1].e);
  return { a: aa, b: bb, f };
});

module.exports = { SHOTS, W, H, G };
