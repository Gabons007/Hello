'use strict';
// Dato curioso 24/12/2026 — El Banko de la Cofradia del Espiritu Santo
// de los Congos de Villa Mella. Planos propios de este video.
const A = require('./art.js');
const P = require('./props.js');
const K = require('./props_congos.js');
const { C } = A;
const E = K.E;

const W = 720, H = 1280, G = 793;      // G = linea de suelo (62% de la altura)
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function pushIn(ctx, lt, dur, from, to, cx, cy) {
  const k = from + (to - from) * ease(lt / Math.max(dur, 0.01));
  const X = cx == null ? W / 2 : cx, Y = cy == null ? H * 0.42 : cy;
  ctx.translate(X, Y); ctx.scale(k, k); ctx.translate(-X, -Y);
}

// ----------------------------------------------------------- fondos base
function campoNoche(ctx, t, opt = {}) {
  K.cieloNoche(ctx, W, H, t);
  K.luna(ctx, opt.lunaX || 586, 196, 52);
  K.loma(ctx, 120, G + 6, 520, 180, '#231a4e');
  K.loma(ctx, 560, G + 6, 460, 140, '#1d1644');
  K.platano(ctx, 64, G + 10, 0.92, t, true);
  K.platano(ctx, 668, G + 14, 1.0, t, true);
  K.suelo(ctx, W, H, G, '#3a2a4a', '#241a36');
}

function patioFiesta(ctx, t) {
  K.cieloNoche(ctx, W, H, t, { top: '#1a1240', mid: '#2d1f5e', bot: '#46306a' });
  K.luna(ctx, 136, 208, 44);
  K.loma(ctx, 600, G + 6, 520, 150, '#241b50');
  K.bohio(ctx, 616, G - 6, 0.9, { luz: true });
  K.platano(ctx, 58, G + 12, 0.95, t, true);
  K.suelo(ctx, W, H, G, '#44314f', '#281d3a');
  K.luzAmbiente(ctx, W, H, 360, G - 180, 460, 'rgba(255,176,86,0.26)');
}

function diaPentecostes(ctx, t) {
  ctx.fillStyle = (() => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#5fa8d8'); g.addColorStop(0.55, '#9fd0e4'); g.addColorStop(1, '#dcebd9');
    return g;
  })();
  ctx.fillRect(0, 0, W, H);
  P.sun(ctx, 596, 190, 56, '#ffe08a');
  P.cloud(ctx, 180, 214, 1.1, 'rgba(255,255,255,0.92)');
  P.cloud(ctx, 520, 290, 0.82, 'rgba(255,255,255,0.8)');
  K.loma(ctx, 150, G + 6, 520, 150, '#5f9a6a');
  K.loma(ctx, 580, G + 6, 460, 120, '#4f8a5c');
  K.platano(ctx, 54, G + 10, 0.95, t, false);
  K.platano(ctx, 676, G + 12, 0.88, t, false);
  K.suelo(ctx, W, H, G, '#8aa86a', '#6c8a52');
}

// ------------------------------------------------------- 1. el gancho
function gancho(ctx, t, lt, d) {
  campoNoche(ctx, t);
  K.niebla(ctx, W, H, t, 0.14);
  ctx.save(); ctx.translate(0, -96); pushIn(ctx, lt, d, 1.12, 1.24, 360, 700);
  K.tumba(ctx, 360, G + 6, 1.45);
  // dos deudos pequenos, de espaldas, a un lado
  A.person(ctx, { x: 136, y: G + 4, s: 0.98, t, skin: C.skin[2], shirt: '#2f2a4e', pants: '#241f3e', shoe: '#30243f', hair: '#17101f', hairStyle: 'curly', mood: 'sad' });
  A.person(ctx, { x: 596, y: G + 10, s: 0.94, t, skin: C.skin[3], shirt: '#3a2f58', pants: '#262046', shoe: '#30243f', hair: '#17101f', hairStyle: 'bob', mood: 'sad' });
  ctx.restore();
  K.vineta(ctx, W, H, 0.55);
}

// ------------------------------------- 2. todavia no eres antepasado
function todaviaNo(ctx, t, lt, d) {
  campoNoche(ctx, t, { lunaX: 626 });
  K.niebla(ctx, W, H, t, 0.1);
  // los antepasados, a la derecha, en circulo de luz
  K.luzAmbiente(ctx, W, H, 528, 560, 300, 'rgba(255,214,120,0.3)');
  K.espiritu(ctx, { x: 452, y: G - 30, s: 0.7, t: t + 1.1, alpha: 0.5, hairStyle: 'bob' });
  K.espiritu(ctx, { x: 560, y: G - 10, s: 0.78, t: t + 2.3, alpha: 0.5, hairStyle: 'curly' });
  K.espiritu(ctx, { x: 650, y: G - 40, s: 0.62, t: t + 0.4, alpha: 0.42 });
  // el recien muerto, solo, a la izquierda, mas grande
  const sep = ease(clamp(lt / 1.4, 0, 1));
  K.espiritu(ctx, { x: 176 - sep * 14, y: G + 2, s: 1.3, t, alpha: 0.78, mood: 'sad' });
  // linea que los separa
  ctx.save();
  ctx.setLineDash([12, 14]); ctx.lineWidth = 4;
  ctx.strokeStyle = `rgba(255,216,77,${0.25 + 0.3 * sep})`;
  ctx.beginPath(); ctx.moveTo(336, 330); ctx.lineTo(336, G - 6); ctx.stroke();
  ctx.restore();
  K.etiqueta(ctx, 'TODAVÍA NO ES ANTEPASADO', 360, 268, { size: 29 });
  K.vineta(ctx, W, H, 0.5);
}

// ------------------------------------------------- 3. donde queda esto
function mapa(ctx, t, lt, d) {
  K.cieloNoche(ctx, W, H, t, { top: '#11163a', mid: '#1b2a5c', bot: '#24406e' });
  const k = 1 + 0.06 * ease(clamp(lt / d, 0, 1));
  ctx.save(); ctx.translate(360, 620); ctx.scale(k, k); ctx.translate(-360, -620);
  K.islaConPin(ctx, 360, 600, 1.62, t);
  ctx.restore();
  K.etiqueta(ctx, 'VILLA MELLA', 420, 346, { size: 38, to: [500, 586] });
  K.etiqueta(ctx, 'al norte de Santo Domingo', 360, 812, { size: 30, col: '#ffffff' });
  K.vineta(ctx, W, H, 0.45);
}

// --------------------------------------------- 4. quienes son los congos
function cofradia(ctx, t, lt, d) {
  patioFiesta(ctx, t);
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.0, 360, 640);
  K.tocador(ctx, { x: 192, y: G + 4, s: 1.06, t, rate: 6.2, skin: C.skin[3], shirt: '#efe7d4', lado: 'izq' });
  K.tocador(ctx, { x: 486, y: G + 14, s: 1.14, t: t + 0.4, rate: 6.8, skin: C.skin[2], shirt: '#d9ccae' });
  ctx.restore();
  K.etiqueta(ctx, 'COFRADÍA DEL ESPÍRITU SANTO', 360, 250, { size: 28 });
  K.etiqueta(ctx, 'fundada en el siglo XVI', 360, 316, { size: 28, col: '#ffffff' });
  K.vineta(ctx, W, H, 0.48);
}

// -------------------------------------- 5. el luto no acaba en el entierro
function lutoSigue(ctx, t, lt, d) {
  campoNoche(ctx, t, { lunaX: 596 });
  K.niebla(ctx, W, H, t, 0.12);
  K.tumba(ctx, 536, G + 8, 1.0, { flores: true });
  // familia sentada en el patio, de luto
  A.person(ctx, { x: 150, y: G + 2, s: 0.95, t, skin: C.skin[2], shirt: '#2b2550', pants: '#221d42', shoe: '#2c2140', hair: '#17101f', hairStyle: 'bob', mood: 'sad' });
  A.person(ctx, { x: 300, y: G + 8, s: 1.0, t: t + 0.6, skin: C.skin[3], shirt: '#332a58', pants: '#241f45', shoe: '#2c2140', hair: '#17101f', hairStyle: 'curly', mood: 'sad' });
  K.etiqueta(ctx, 'EL LUTO NO TERMINA AQUÍ', 360, 258, { size: 32 });
  K.vineta(ctx, W, H, 0.52);
}

// --------------------------------------------------- 6. pasan los anos
function tresAnos(ctx, t, lt, d) {
  K.cieloNoche(ctx, W, H, t, { top: '#160f3a', mid: '#271a58', bot: '#3a2566' });
  K.luna(ctx, 606, 200, 46);
  K.loma(ctx, 360, G + 6, 820, 160, '#221a4a');
  K.platano(ctx, 60, G + 10, 0.9, t, true);
  K.suelo(ctx, W, H, G, '#3a2a4a', '#241a36');
  K.tumba(ctx, 360, G + 8, 1.3, { flores: true });
  K.vela(ctx, 196, G + 2, 1.3, t);
  K.vela(ctx, 530, G + 6, 1.3, t);
  const k = clamp(lt / (d * 0.72), 0, 1.2);
  K.anosPasando(ctx, 360, 330, 1.0, k);
  if (lt > d * 0.58) {
    const a = ease(clamp((lt - d * 0.58) / 0.45, 0, 1));
    ctx.save(); ctx.globalAlpha = a;
    K.etiqueta(ctx, 'EL BANKO', 360, 470, { size: 50 });
    ctx.restore();
  }
  K.niebla(ctx, W, H, t, 0.1);
  K.vineta(ctx, W, H, 0.5);
}

// ---------------------------------- 7. se monta el tumulo y baja el muneco
function montarTumulo(ctx, t, lt, d) {
  patioFiesta(ctx, t);
  const crece = ease(clamp(lt / (d * 0.45), 0, 1));
  const munecoIn = ease(clamp((lt - d * 0.5) / (d * 0.35), 0, 1));
  ctx.save();
  ctx.translate(360, G + 10); ctx.scale(1, crece * 0.35 + 0.65); ctx.translate(-360, -(G + 10));
  K.tumulo(ctx, 360, G + 10, 1.12, t, { muneco: munecoIn > 0.01, munecoIn });
  ctx.restore();
  K.etiqueta(ctx, 'EL TÚMULO DEL VELORIO', 360, 250, { size: 30 });
  if (munecoIn > 0.25) {
    ctx.save(); ctx.globalAlpha = ease(clamp((munecoIn - 0.25) / 0.4, 0, 1));
    K.etiqueta(ctx, 'un muñeco representa al difunto', 360, 318, { size: 26, col: '#ffffff' });
    ctx.restore();
  }
  K.vineta(ctx, W, H, 0.5);
}

// ----------------------------------------- 8. suenan los congos, la paloma
function suenanCongos(ctx, t, lt, d) {
  patioFiesta(ctx, t);
  K.luzAmbiente(ctx, W, H, 360, 300, 380, 'rgba(255,240,190,0.3)');
  K.paloma(ctx, 360, 268 - ease(clamp(lt / 1.2, 0, 1)) * 14, 1.25, t);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 660);
  K.tocador(ctx, { x: 180, y: G + 10, s: 1.12, t, rate: 7.4, skin: C.skin[3], shirt: '#f0e8d6', lado: 'izq' });
  K.tocador(ctx, { x: 500, y: G + 16, s: 1.18, t: t + 0.33, rate: 7.4, skin: C.skin[2], shirt: '#ded0b2' });
  ctx.restore();
  K.etiqueta(ctx, 'LOS CONGOS', 360, 392, { size: 34 });
  K.vineta(ctx, W, H, 0.48);
}

// ------------------------------- 9. la comunidad baila y ya es antepasado
function yaEsAntepasado(ctx, t, lt, d) {
  patioFiesta(ctx, t);
  const sube = ease(clamp((lt - d * 0.35) / (d * 0.5), 0, 1));
  K.luzAmbiente(ctx, W, H, 360, 420 - sube * 80, 300 + sube * 160, `rgba(255,228,150,${0.22 + sube * 0.2})`);
  K.tumulo(ctx, 360, G + 12, 0.78, t, { muneco: true, velas: true });
  // gente bailando a los lados
  const paso = (ph) => Math.sin(t * 5 + ph) * 0.1;
  for (const [x, s, ph, hs] of [[132, 0.9, 0, 'curly'], [596, 0.94, 1.6, 'bob']]) {
    ctx.save();
    ctx.translate(x, G); ctx.rotate(paso(ph)); ctx.translate(-x, -G);
    A.person(ctx, { x, y: G + 6, s, t, skin: C.skin[2], shirt: '#e8dfc8', pants: '#5a4a7a', shoe: '#5a4028', hair: '#17101f', hairStyle: hs, mood: 'happy', pose: 'up' });
    ctx.restore();
  }
  // el difunto sube ya como antepasado
  ctx.save(); ctx.globalAlpha = 0.4 + sube * 0.45;
  K.espiritu(ctx, { x: 360, y: 470 - sube * 90, s: 0.72, t, alpha: 1, mood: 'calm' });
  ctx.restore();
  if (sube > 0.3) {
    ctx.save(); ctx.globalAlpha = ease(clamp((sube - 0.3) / 0.4, 0, 1));
    K.etiqueta(ctx, 'AHORA SÍ ES ANTEPASADO', 360, 258, { size: 31 });
    ctx.restore();
  }
  K.vineta(ctx, W, H, 0.46);
}

// ------------------------------------------- 10. los de luto no bailan
function noBailan(ctx, t, lt, d) {
  patioFiesta(ctx, t);
  // al fondo, la fiesta
  ctx.save(); ctx.globalAlpha = 0.5;
  K.tocador(ctx, { x: 560, y: G - 46, s: 0.66, t, rate: 7, skin: C.skin[3], shirt: '#cdc0a4' });
  ctx.restore();
  // delante, la familia de luto, quieta
  A.person(ctx, { x: 192, y: G + 10, s: 1.08, t: 0, skin: C.skin[2], shirt: '#2b2550', pants: '#221d42', shoe: '#2c2140', hair: '#17101f', hairStyle: 'bob', mood: 'sad' });
  A.person(ctx, { x: 370, y: G + 16, s: 1.12, t: 0, skin: C.skin[3], shirt: '#332a58', pants: '#241f45', shoe: '#2c2140', hair: '#17101f', hairStyle: 'curly', mood: 'sad' });
  K.etiqueta(ctx, 'LOS DE LUTO NO BAILAN', 360, 252, { size: 32 });
  K.vineta(ctx, W, H, 0.5);
}

// --------------------------------------------------- 11. como se sabe
function comoSeSabe(ctx, t, lt, d) {
  K.cieloNoche(ctx, W, H, t, { top: '#140e36', mid: '#221750', bot: '#2e205c' });
  K.loma(ctx, 360, G + 6, 860, 130, '#1f1748');
  K.suelo(ctx, W, H, G, '#352646', '#211832');
  ctx.save(); ctx.globalAlpha = 0.55;
  K.tocador(ctx, { x: 566, y: G + 6, s: 0.76, t, rate: 6, skin: C.skin[3], shirt: '#d8ccb0' });
  ctx.restore();
  const a = ease(clamp(lt / 0.5, 0, 1));
  ctx.save(); ctx.globalAlpha = a;
  K.tarjetaFuente(ctx, 360, 430, 600, [
    ['CÓMO SE SABE', 30, '#ffd84d'],
    ['Hernández Soto y Sánchez', 34],
    ['revista Ecos, UASD, 1998', 30, '#cdbff2'],
  ]);
  ctx.restore();
  if (lt > d * 0.5) {
    const b = ease(clamp((lt - d * 0.5) / 0.5, 0, 1));
    ctx.save(); ctx.globalAlpha = b;
    K.tarjetaFuente(ctx, 360, 690, 600, [
      ['UNESCO', 34, '#ffd84d'],
      ['Patrimonio de la Humanidad', 30],
    ], { bg: 'rgba(40,22,86,0.95)' });
    ctx.restore();
  }
  K.vineta(ctx, W, H, 0.45);
}

// ------------------------------------------------- 12. que queda hoy
function hoyPentecostes(ctx, t, lt, d) {
  diaPentecostes(ctx, t);
  K.paloma(ctx, 360, 300, 1.15, t);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 660);
  K.tocador(ctx, { x: 182, y: G + 8, s: 1.08, t, rate: 6.6, skin: C.skin[3], shirt: '#ffffff', pants: '#3f6ea8', lado: 'izq' });
  K.tocador(ctx, { x: 506, y: G + 14, s: 1.14, t: t + 0.5, rate: 6.6, skin: C.skin[2], shirt: '#ffffff', pants: '#8a4a3a' });
  ctx.restore();
  K.etiqueta(ctx, 'CADA PENTECOSTÉS, HOY', 360, 426, { size: 32 });
  K.vineta(ctx, W, H, 0.34);
}

// ------------------------------------------------ 13. la pregunta final
function preguntaFinal(ctx, t, lt, d) {
  campoNoche(ctx, t, { lunaX: 150 });
  K.niebla(ctx, W, H, t, 0.13);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 640);
  K.tumulo(ctx, 360, G + 10, 1.0, t, { muneco: true });
  ctx.restore();
  K.etiqueta(ctx, '¿QUIÉN IRÍA AL TUYO?', 360, 262, { size: 38 });
  K.vineta(ctx, W, H, 0.52);
}

// -------------------------------------------------------- 14. cierre
function cierre(ctx, t, lt, d) {
  patioFiesta(ctx, t);
  K.paloma(ctx, 572, 286, 0.78, t);
  K.tocador(ctx, { x: 286, y: G + 12, s: 1.14, t, rate: 6.4, skin: C.skin[3], shirt: '#f0e8d6', mood: 'happy' });
  const chips = [['COMENTA', 0.0], ['COMPÁRTELO', 0.9], ['SÍGUEME', 1.8]];
  for (let i = 0; i < chips.length; i++) {
    const [txt, delay] = chips[i];
    const a = ease(clamp((lt - delay) / 0.45, 0, 1));
    if (a <= 0.01) continue;
    ctx.save(); ctx.globalAlpha = a;
    K.etiqueta(ctx, txt, 360, 236 + i * 74, { size: 32 });
    ctx.restore();
  }
  K.vineta(ctx, W, H, 0.46);
}

// --------------------------------------------------------- montaje
// Los cortes caen en los limites de frase que trae align.json.
const ALIGN = JSON.parse(require('fs').readFileSync(process.env.ALIGN || 'align.json', 'utf8'));
const segs = ALIGN.segs;
const segStart = (i) => segs[Math.min(i, segs.length - 1)].s;
const segEnd = (i) => segs[Math.min(i, segs.length - 1)].e;

// frase inicial -> plano  (una entrada por corte)
const PLAN = [
  [0, gancho],
  [1, todaviaNo],
  [2, mapa],
  [3, cofradia],
  [4, lutoSigue],
  [5, tresAnos],
  [6, montarTumulo],
  [7, suenanCongos],
  [8, yaEsAntepasado],
  [9, noBailan],
  [10, comoSeSabe],
  [11, hoyPentecostes],
  [12, preguntaFinal],
  [13, cierre],
];

const SHOTS = PLAN.map(([i, f], k) => {
  const next = PLAN[k + 1];
  const a = k === 0 ? 0 : segStart(i) - 0.12;
  const b = next ? segStart(next[0]) - 0.12 : Math.max(ALIGN.dur, segEnd(segs.length - 1));
  return { a, b, f };
});

module.exports = { SHOTS, W, H, G };
