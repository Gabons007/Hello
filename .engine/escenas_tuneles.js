'use strict';
// Dato curioso 27/12/2026 — los tuneles de la Zona Colonial son las
// alcantarillas que mando cavar Nicolas de Ovando en 1502. Planos propios.
const A = require('./art.js');
const P = require('./props.js');
const Z = require('./props_colonial.js');
const T = require('./props_tuneles.js');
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

// --------------------------------------------------------- fondos base
function calleNoche(ctx, t, opt = {}) {
  Z.nocheCalle(ctx, W, H);
  Z.casaColonial(ctx, 96, G - 10, 1.08, { col: '#352963', h: 330 });
  Z.casaColonial(ctx, 324, G - 16, 0.95, { col: '#2f2458', h: 300 });
  Z.casaColonial(ctx, 608, G - 8, 1.12, { col: '#3a2d68', h: 350 });
  Z.farol(ctx, 214, G - 300, 1.25, t, 1);
  Z.farol(ctx, 520, G - 288, 1.1, t, 1);
  Z.adoquines(ctx, W, H, G);
  P.fog(ctx, W, H, t, 0.08);
}

function calleDia(ctx, t) {
  Z.diaCalido(ctx, W, H);
  P.sun(ctx, 594, 206, 58, '#ffe08a');
  P.cloud(ctx, 168, 232, 1.05, 'rgba(255,255,255,0.9)');
  P.cloud(ctx, 520, 300, 0.8, 'rgba(255,255,255,0.78)');
}

// ------------------------------------------------ 1. el gancho (0.0-4.8)
function gancho(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.1, W / 2, G - 60);
  calleNoche(ctx, t);

  // el vecino, de pie junto a la reja que acaba de abrir
  const open = ease(clamp((lt - 1.1) / 1.5, 0, 1));
  A.person(ctx, {
    x: 206, y: G + 24, s: 1.46, t,
    shirt: '#c8a24a', pants: '#2f3b63', skin: C.skin[2],
    pose: 'stand', mood: lt > 1.6 ? 'scared' : 'calm', hairStyle: 'curly',
  });
  T.rejilla(ctx, 492, G + 74, 320, 150, { open });
  // el resplandor frio que sube del hueco
  if (open > 0.1) {
    const g = ctx.createRadialGradient(492, G + 74, 6, 492, G + 74, 300);
    g.addColorStop(0, `rgba(120,205,225,${0.34 * open})`);
    g.addColorStop(1, 'rgba(120,205,225,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(492, G + 74, 300, 0, Math.PI * 2); ctx.fill();
  }
  P.vignette(ctx, W, H, 0.46);
  ctx.restore();
  if (lt > 0.5) {
    ctx.globalAlpha = fadeIn(lt - 0.5, 0.5);
    P.labelChip(ctx, 'Zona Colonial · Santo Domingo', W / 2, 236, { size: 32 });
    ctx.globalAlpha = 1;
  }
}

// ------------------------------- 2. no veras ni un pirata (4.8-7.2)
function sinPirata(ctx, t, lt, d) {
  T.tunel(ctx, W, H, t, { rings: 6, luz: false });
  const des = ease(clamp((lt - 0.7) / 1.2, 0, 1));          // se desvanece
  T.pirata(ctx, 352, 806, 1.9, t, { alpha: 0.9 * (1 - des * 0.82), mood: 'smug' });
  T.noSigno(ctx, 352, 560, 168, ease(clamp((lt - 0.55) / 0.45, 0, 1)));
  P.vignette(ctx, W, H, 0.5);
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'Ni piratas ni pasadizos', W / 2, 238, { size: 32, bg: 'rgba(170,45,38,0.9)' });
  ctx.globalAlpha = 1;
}

// --------------------- 3. dentro de la alcantarilla (7.2-13.04)
function dentro(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.02, 1.16, W / 2, 620);
  T.tunel(ctx, W, H, t, { rings: 7 });
  // una figura pequena al fondo, con farol: da la escala del conducto
  const walk = ease(clamp(lt / d, 0, 1));
  const px = 300 + walk * 26;
  A.person(ctx, {
    x: px, y: 742, s: 0.74, t,
    shirt: '#c8a24a', pants: '#2f3b63', skin: C.skin[2], pose: 'walk', mood: 'calm',
  });
  Z.farol(ctx, px + 58, 612, 0.9, t, 1);
  P.fog(ctx, W, H, t, 0.1);
  P.vignette(ctx, W, H, 0.52);
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt, 0.45);
  P.labelChip(ctx, 'Alcantarilla de 1502 · aún en uso', W / 2, 232, { size: 31 });
  ctx.globalAlpha = 1;
}

// ------------------- 4. Santo Domingo, primera ciudad (13.04-17.68)
function laCiudad(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.08, W / 2, 620);
  calleDia(ctx, t);
  // perfil de la ciudad antigua
  T.catedral(ctx, 268, G - 4, 1.18, { col: '#c9ab7d', techo: '#a9794f', win: '#6b5338' });
  T.alcazar(ctx, 566, G - 4, 1.0, { col: '#bfa073', win: '#6b5338' });
  Z.casaColonial(ctx, 116, G - 4, 0.8, { col: '#d4b887', h: 220, win: '#7a5f3c' });
  // el rio Ozama por delante
  ctx.beginPath(); ctx.rect(0, G - 4, W, H - G + 4);
  A.fs(ctx, '#7fb3bf', 0);
  ctx.strokeStyle = 'rgba(240,252,255,0.5)'; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    const yy = G + 24 + i * 34;
    ctx.beginPath();
    for (let xx = 0; xx <= W; xx += 40) ctx.lineTo(xx, yy + Math.sin(xx / 64 + t * 2 + i) * 6);
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'Primera ciudad europea de América', W / 2, 228, { size: 30 });
  if (lt > 1.5) {
    ctx.globalAlpha = fadeIn(lt - 1.5, 0.5);
    P.labelChip(ctx, 'Catedral', 296, 700, { size: 27, bg: 'rgba(28,16,48,0.86)' });
    P.labelChip(ctx, 'Alcázar', 566, 700, { size: 27, bg: 'rgba(28,16,48,0.86)' });
  }
  ctx.globalAlpha = 1;
}

// ------------------------- 5. Ovando manda rehacerla (17.68-22.40)
function ovando(ctx, t, lt, d) {
  calleDia(ctx, t);
  Z.adoquines(ctx, W, H, G);
  // andamio y obra en piedra al fondo
  Z.casaColonial(ctx, 556, G - 4, 1.22, { col: '#c4a67a', h: 360, win: '#6b5338' });
  ctx.strokeStyle = '#8a5a32'; ctx.lineWidth = 9;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(430, G - 70 - i * 104); ctx.lineTo(684, G - 70 - i * 104); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(446, G); ctx.lineTo(446, G - 320); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(668, G); ctx.lineTo(668, G - 320); ctx.stroke();
  // la zanja abierta en la calle para meter el conducto
  ctx.beginPath();
  ctx.moveTo(322, G + 30); ctx.lineTo(690, G + 30);
  ctx.lineTo(720, G + 118); ctx.lineTo(288, G + 118); ctx.closePath();
  A.fs(ctx, '#241a3c', 6);
  ctx.beginPath();
  ctx.moveTo(352, G + 54); ctx.lineTo(664, G + 54);
  ctx.lineTo(684, G + 104); ctx.lineTo(332, G + 104); ctx.closePath();
  A.fs(ctx, '#140d28', 0);

  // obrero cavando la zanja del drenaje
  const golpe = Math.sin(t * 3.4);
  A.person(ctx, {
    x: 486, y: G + 24, s: 1.0, t,
    shirt: '#7e6a49', pants: '#4a3c2c', skin: C.skin[3], pose: 'up', mood: 'calm',
  });
  T.pico(ctx, 552, G - 330, 0.95, golpe * 0.34);

  // el gobernador, en primer plano con el plano enrollado en la mano
  A.person(ctx, {
    x: 206, y: G + 56, s: 1.62, t,
    shirt: '#3d2f62', pants: '#2a2049', skin: C.skin[1], pose: 'stand', mood: 'calm', hairStyle: 'short',
  });
  T.planoRollo(ctx, 292, G - 106, 0.92, -0.34);
  P.vignette(ctx, W, H, 0.32);
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'Nicolás de Ovando, gobernador · 1502', W / 2, 228, { size: 29 });
  ctx.globalAlpha = 1;
}

// ------------------------------ 6. los dos drenajes (22.40-26.90)
function dosDrenajes(ctx, t, lt, d) {
  Z.nocheInterior(ctx, W, H);
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.06, W / 2, 560);
  T.planoCiudad(ctx, W / 2, 556, 580, 520, t, {
    k1: ease(clamp((lt - 0.5) / 0.8, 0, 1)),
    k2: ease(clamp((lt - 1.9) / 0.8, 0, 1)),
  });
  ctx.restore();
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'Dos drenajes bajo la ciudad', W / 2, 212, { size: 31 });
  ctx.globalAlpha = 1;
  if (lt > 1.0) {
    ctx.globalAlpha = fadeIn(lt - 1.0, 0.4);
    P.labelChip(ctx, 'el de Ovando', 190, 884, { size: 27, bg: 'rgba(170,45,38,0.95)' });
    ctx.globalAlpha = 1;
  }
  if (lt > 2.3) {
    ctx.globalAlpha = fadeIn(lt - 2.3, 0.4);
    P.labelChip(ctx, 'el de las Atarazanas', 476, 884, { size: 27, bg: 'rgba(32,96,112,0.97)' });
    ctx.globalAlpha = 1;
  }
}

// ------------------------------- 7. lo que dice la leyenda (26.90-31.72)
function laLeyenda(ctx, t, lt, d) {
  Z.nocheCalle(ctx, W, H);
  P.fog(ctx, W, H, t, 0.07);
  // los dos edificios que la leyenda une
  T.alcazar(ctx, 168, 600, 0.80, { col: '#473a74', win: '#231a4e' });
  T.catedral(ctx, 544, 612, 0.74, { col: '#473a74', techo: '#5a4489', win: '#231a4e' });
  P.labelChip(ctx, 'Alcázar', 168, 532, { size: 26 });
  P.labelChip(ctx, 'Catedral', 562, 520, { size: 26 });
  // el pasadizo imaginario y el pirata que lo cuenta
  T.pasadizo(ctx, 168, 614, 544, 620, t, ease(clamp((lt - 0.6) / 0.8, 0, 1)), 68);
  T.pirata(ctx, 356, 944, 0.9, t, { alpha: 0.6, mood: 'smug' });
  P.vignette(ctx, W, H, 0.42);
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'Lo que cuenta la leyenda', W / 2, 212, { size: 31, bg: 'rgba(100,70,160,0.9)' });
  ctx.globalAlpha = 1;
}

// ------------------- 8. ninguna fuente lo sostiene (31.72-34.00)
function sinFuente(ctx, t, lt, d) {
  Z.nocheCalle(ctx, W, H);
  T.alcazar(ctx, 168, 600, 0.80, { col: '#3b3060', win: '#211a44' });
  T.catedral(ctx, 544, 612, 0.74, { col: '#3b3060', techo: '#4a3c75', win: '#211a44' });
  P.labelChip(ctx, 'Alcázar', 168, 532, { size: 26 });
  P.labelChip(ctx, 'Catedral', 562, 520, { size: 26 });
  T.pasadizo(ctx, 168, 614, 544, 620, t, 0.32, 68);
  T.sello(ctx, W / 2, 700, 1.3, 'SIN FUENTE', ease(clamp((lt - 0.25) / 0.4, 0, 1)));
  P.vignette(ctx, W, H, 0.46);
  ctx.globalAlpha = fadeIn(lt, 0.35);
  P.labelChip(ctx, 'Ningún archivo lo documenta', W / 2, 212, { size: 30, bg: 'rgba(170,45,38,0.9)' });
  ctx.globalAlpha = 1;
}

// --------------- 9. la capital se inunda, la Zona no (34.00-38.96)
function seInunda(ctx, t, lt, d) {
  Z.nocheCalle(ctx, W, H);
  // izquierda: ciudad nueva con el agua subiendo
  T.edificioModerno(ctx, 128, 700, 1.0, { h: 300, col: '#39406e' });
  T.edificioModerno(ctx, 268, 700, 0.9, { h: 250, col: '#323a64' });
  T.calleInundada(ctx, W, 700, ease(clamp((lt - 0.5) / 1.6, 0, 1)), t);
  // una franja divide las dos mitades
  ctx.save();
  ctx.beginPath(); ctx.rect(368, 0, W - 368, H); ctx.clip();
  Z.nocheCalle(ctx, W, H);
  Z.casaColonial(ctx, 470, 700, 0.9, { col: '#3a2d68', h: 270 });
  T.catedral(ctx, 636, 700, 0.72, { col: '#43356d', techo: '#5a4489', win: '#241c4c' });
  Z.adoquines(ctx, W, H, 700);
  T.rejilla(ctx, 470, 790, 150, 70, { open: 0.25 });
  ctx.restore();
  ctx.strokeStyle = 'rgba(232,192,106,0.8)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(368, 300); ctx.lineTo(368, 900); ctx.stroke();
  P.rain(ctx, W, H, t, 70);
  // el recorte de prensa
  if (lt > 2.4) {
    ctx.save();
    ctx.globalAlpha = fadeIn(lt - 2.4, 0.45);
    P.newspaper(ctx, 176, 866, 0.58, -0.09, 'EL CARIBE', '1502');
    ctx.restore();
  }
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, 'La capital se inunda', 184, 212, { size: 25, bg: 'rgba(32,96,112,0.95)' });
  P.labelChip(ctx, 'La Zona Colonial, no', 536, 212, { size: 25, bg: 'rgba(60,110,70,0.95)' });
  ctx.globalAlpha = 1;
}

// ----------------- 10. la desagua la obra de 1502 (38.96-41.90)
function desagua(ctx, t, lt, d) {
  ctx.save();
  pushIn(ctx, lt, d, 1.1, 1.0, W / 2, 660);
  Z.nocheCalle(ctx, W, H);
  Z.adoquines(ctx, W, H, 400);
  T.rejilla(ctx, W / 2, 470, 320, 150, { open: 0.5 });
  T.chorro(ctx, W / 2, 402, 220, 92, t, 1);
  // lo que hay debajo: el conducto que sigue funcionando
  ctx.save();
  ctx.beginPath(); A.rr(ctx, 150, 580, 420, 330, 20); ctx.clip();
  T.tunel(ctx, W, H, t, { rings: 4, vy: 660, base: 915, luz: false, cx: W / 2 });
  ctx.restore();
  ctx.beginPath(); A.rr(ctx, 150, 580, 420, 330, 20);
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(232,192,106,0.85)'; ctx.stroke();
  ctx.restore();
  P.vignette(ctx, W, H, 0.4);
  ctx.globalAlpha = fadeIn(lt, 0.35);
  P.labelChip(ctx, 'Drenaje de 1502, todavía activo', W / 2, 212, { size: 30 });
  ctx.globalAlpha = 1;
}

// --------------------------------- 11. cierre (41.90-fin)
function cierre(ctx, t, lt, d) {
  calleNoche(ctx, t);
  A.person(ctx, {
    x: 300, y: G + 44, s: 1.55, t,
    shirt: '#c8a24a', pants: '#2f3b63', skin: C.skin[2],
    pose: 'stand', mood: 'calm', hairStyle: 'curly',
  });
  T.rejilla(ctx, 540, G + 58, 210, 100, { open: 0.7 });
  P.vignette(ctx, W, H, 0.5);
  ctx.globalAlpha = fadeIn(lt, 0.4);
  P.labelChip(ctx, '¿Tú bajarías?', W / 2, 232, { size: 34, bg: 'rgba(109,51,214,0.92)' });
  ctx.globalAlpha = 1;
}

const SHOTS = [
  { a: 0.00, b: 4.80, f: gancho },
  { a: 4.80, b: 7.20, f: sinPirata },
  { a: 7.20, b: 13.04, f: dentro },
  { a: 13.04, b: 17.68, f: laCiudad },
  { a: 17.68, b: 22.40, f: ovando },
  { a: 22.40, b: 26.90, f: dosDrenajes },
  { a: 26.90, b: 31.72, f: laLeyenda },
  { a: 31.72, b: 34.00, f: sinFuente },
  { a: 34.00, b: 38.96, f: seInunda },
  { a: 38.96, b: 41.90, f: desagua },
  { a: 41.90, b: 46.20, f: cierre },
];

module.exports = { SHOTS, W, H, G };
