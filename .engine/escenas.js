'use strict';
// Andrea, la de Moca — Parte 1. Planos propios de esta parte.
const A = require('./art.js');
const P = require('./props.js');
const M = require('./props_moca.js');
const { C, person } = A;

const W = 720, H = 1280, G = 793;   // G = linea de suelo (62% de la altura)
const Y1 = 824, Y2 = 648;           // apoyo de primer plano y de segunda fila
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function pushIn(ctx, lt, dur, from, to, cx, cy) {
  const k = from + (to - from) * ease(lt / Math.max(dur, 0.01));
  ctx.translate(cx == null ? W / 2 : cx, cy == null ? H * 0.42 : cy);
  ctx.scale(k, k);
  ctx.translate(-(cx == null ? W / 2 : cx), -(cy == null ? H * 0.42 : cy));
}

// ---------------------------------------------------------- fondos base
// Campo santo al atardecer: cielo, loma, verja y filas de tumbas.
function campoSanto(ctx, t, opt = {}) {
  (opt.noche ? M.nocheCementerio : M.atardecerCementerio)(ctx, W, H);
  const HOR = opt.hor == null ? 452 : opt.hor;   // linea del horizonte
  P.mountain(ctx, 150, HOR, 460, 160, opt.noche ? '#2b1e4e' : '#4e3a6b');
  P.mountain(ctx, 580, HOR, 400, 128, opt.noche ? '#241a44' : '#453263');
  if (opt.casas !== false) {
    M.casaCampo(ctx, 92, HOR, 0.58, { col: '#5a4b7d', techo: '#7a4047' });
    M.casaCampo(ctx, 626, HOR, 0.5, { col: '#534573', techo: '#6f3b43' });
  }
  M.verjaCementerio(ctx, W, HOR, { h: 108, col: opt.noche ? '#3c3159' : '#4b3f6b' });
  M.tierra(ctx, W, H, HOR, opt.suelo || {});
  if (opt.arbol !== false) M.arbolSeco(ctx, 648, HOR + 76, 1.0, { col: opt.noche ? '#2a1e38' : '#3a2a46' });
}

// fila de tumbas de fondo, pequeñas
function filaTumbas(ctx, y, s, opt = {}) {
  const xs = opt.xs || [88, 252, 416, 580];
  xs.forEach((x, i) => {
    M.tumba(ctx, x, y, s, {
      cruz: 'buena', sucia: i === (opt.suciaIdx == null ? -1 : opt.suciaIdx),
      flores: opt.flores !== false && i % 2 === 0,
    });
  });
}

// ------------------------------------------------- 1. gancho: la pregunta
function gancho(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, arbol: true });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 360, 620);
  filaTumbas(ctx, Y2, 0.6, { xs: [96, 610], flores: false });
  M.tumba(ctx, 268, Y1, 1.85, { cruz: 'vieja', sucia: true });
  M.andrea(ctx, { x: 500, y: Y1 + 10, s: 2.1, pose: 'alcanzaIzq', mood: 'fear', t });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.14);
  P.vignette(ctx, W, H, 0.55);
}

// ------------------------------------- 2. la tumba que queda sin nombre
function tumbaSinNombre(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.0, 360, 640);
  M.tumba(ctx, 360, Y1, 2.1, { cruz: 'falta' });
  ctx.restore();
  P.labelChip(ctx, 'SIN CRUZ = SIN NOMBRE', 360, 300, { size: 34, bg: 'rgba(192,52,44,0.95)' });
  P.fog(ctx, W, H, t, 0.12);
  P.vignette(ctx, W, H, 0.5);
}

// --------------------------------- 3. la regla que cuentan los viejos
function reglaViejos(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 300, 600);
  M.cruzMadera(ctx, 296, Y1, 2.6, { estado: 'vieja' });
  M.velon(ctx, 530, Y1, 1.7, t, 0.8);
  ctx.restore();
  P.labelChip(ctx, 'LO QUE CUENTAN EN MOCA', 360, 280, { size: 32 });
  P.fog(ctx, W, H, t, 0.16);
  P.vignette(ctx, W, H, 0.55);
}

// -------------------------- 4. el muerto viene a buscar su cruz
function vieneABuscarla(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, casas: false });
  const k = ease(clamp(lt / Math.max(d, 0.01), 0, 1));
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.12, 360, 600);
  M.tumba(ctx, 214, Y1, 1.5, { cruz: 'buena' });
  M.tumba(ctx, 516, Y1, 1.5, { cruz: 'falta' });
  // sombra larga que avanza de la tumba vacía hacia la otra
  ctx.save();
  ctx.globalAlpha = 0.55 + 0.25 * k;
  ctx.beginPath();
  ctx.ellipse(516 - 250 * k, Y1 + 6, 94, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#0b0614'; ctx.fill();
  ctx.restore();
  // figura alargada, sin rasgos
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.5 * k;
  ctx.beginPath();
  A.rr(ctx, 516 - 250 * k - 40, Y1 - 268, 80, 272, 40);
  ctx.fillStyle = '#0d0718'; ctx.fill();
  ctx.restore();
  ctx.restore();
  P.labelChip(ctx, 'VIENE A BUSCARLA', 360, 290, { size: 34, bg: 'rgba(192,52,44,0.95)' });
  P.fog(ctx, W, H, t, 0.2);
  P.vignette(ctx, W, H, 0.58);
}

// ------------------------------------------------- 5. dónde queda Moca
function mapaMoca(ctx, t, lt, d) {
  M.diaNublado(ctx, W, H);
  P.vignette(ctx, W, H, 0.35);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 520);
  M.islaMoca(ctx, 356, 470, 1.62, { pin: 'MOCA', col: '#4b3f6b' });
  ctx.restore();
  M.fichaDato(ctx, 360, 744, 630, [
    'PROVINCIA ESPAILLAT',
    'Capital: Moca',
    'En el Cibao, al norte del país',
  ], { size: 30 });
}

// ------------------------------------------------- 6. quién es Andrea
function presentaAndrea(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 660);
  filaTumbas(ctx, Y2, 0.56, { xs: [98, 612] });
  M.andrea(ctx, { x: 360, y: Y1 + 8, s: 2.45, mood: 'sad', t });
  ctx.restore();
  P.labelChip(ctx, 'ANDREA', 360, 212, { size: 42, bg: 'rgba(255,216,77,0.95)', fg: '#1c1030' });
  P.labelChip(ctx, '10 años · Moca', 360, 292, { size: 30 });
  P.vignette(ctx, W, H, 0.45);
}

// ------------------------------------------- 7. el entierro del abuelo
function entierroAbuelo(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: false, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.0, 360, 700);
  M.fosa(ctx, 316, Y1 + 6, 1.45, { ataud: true });
  M.dolientes(ctx, [84, 196, 552, 650], Y1 + 10, 1.35, t);
  M.andrea(ctx, { x: 396, y: Y1 + 10, s: 1.5, mood: 'sad', t });
  ctx.restore();
  P.labelChip(ctx, 'EL ENTIERRO DEL ABUELO', 360, 270, { size: 34 });
  P.vignette(ctx, W, H, 0.45);
}

// ------------------------------- 8. aquí la tumba no se deja sola
function noSeDejaSola(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: false, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 640);
  M.tumba(ctx, 182, Y1, 1.45, { cruz: 'buena', flores: true });
  M.tumba(ctx, 534, Y1, 1.45, { cruz: 'buena', flores: true });
  M.ramo(ctx, 358, Y1 - 4, 1.9);
  ctx.restore();
  P.labelChip(ctx, 'LA TUMBA NO SE DEJA SOLA', 360, 280, { size: 32 });
  P.vignette(ctx, W, H, 0.42);
}

// ------------------------------- 9. el 2 de noviembre (dato real)
function dosDeNoviembre(ctx, t, lt, d) {
  M.diaNublado(ctx, W, H);
  M.tierra(ctx, W, H, 452, {});
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 680);
  M.tumba(ctx, 360, Y1, 1.75, { cruz: 'buena', flores: true });
  M.velon(ctx, 128, Y1, 1.7, t, 1);
  M.velon(ctx, 598, Y1, 1.7, t, 1);
  ctx.restore();
  M.fichaDato(ctx, 360, 268, 640, [
    'CADA 2 DE NOVIEMBRE',
    'Día de los Fieles Difuntos',
  ], { size: 32 });
  P.vignette(ctx, W, H, 0.38);
}

// ---------------------------- 10. cubetas, brochas y pintura
function cubetasBrochas(ctx, t, lt, d) {
  M.diaNublado(ctx, W, H);
  M.tierra(ctx, W, H, 452, {});
  ctx.save(); pushIn(ctx, lt, d, 1.02, 1.1, 360, 700);
  M.cubeta(ctx, 150, Y1, 3.0);
  M.brocha(ctx, 368, Y1, 3.1, -0.42);
  // lata de pintura
  ctx.beginPath(); A.rr(ctx, 500, Y1 - 150, 170, 150, 12); A.fs(ctx, '#e8e4dc', 6);
  ctx.beginPath(); A.rr(ctx, 516, Y1 - 132, 138, 40, 8); A.fs(ctx, '#b9b2a6', 0);
  ctx.restore();
  P.labelChip(ctx, 'CUBETAS · BROCHAS · PINTURA', 360, 290, { size: 30 });
  P.vignette(ctx, W, H, 0.4);
}

// ---------------------------- 11. lavan, pintan y ponen flores
function lavanPintan(ctx, t, lt, d) {
  M.diaNublado(ctx, W, H);
  M.tierra(ctx, W, H, 452, {});
  const k = ease(clamp(lt / 1.6, 0, 1));
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 700);
  // la misma tumba, sucia a la izquierda, limpia a la derecha
  M.tumba(ctx, 172, Y1, 1.3, { cruz: 'vieja', sucia: true });
  M.tumba(ctx, 548, Y1, 1.3, { cruz: 'buena', flores: true });
  // flecha de transformación
  ctx.save();
  ctx.globalAlpha = k;
  ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(312, Y1 - 92); ctx.lineTo(408, Y1 - 92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(408, Y1 - 92); ctx.lineTo(386, Y1 - 110); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(408, Y1 - 92); ctx.lineTo(386, Y1 - 74); ctx.stroke();
  ctx.restore();
  ctx.restore();
  P.labelChip(ctx, 'LA LAVAN Y LA PINTAN', 360, 280, { size: 32 });
  P.vignette(ctx, W, H, 0.4);
}

// --------------------------- 12. esto sale en la prensa (documentado)
function enLaPrensa(ctx, t, lt, d) {
  M.diaNublado(ctx, W, H);
  P.vignette(ctx, W, H, 0.3);
  ctx.save(); pushIn(ctx, lt, d, 0.96, 1.04, 360, 480);
  M.recortePrensa(ctx, 360, 470, 1.35, -0.035, 'PRENSA DOMINICANA',
    'Las familias acuden\na limpiar y pintar\nlas tumbas');
  ctx.restore();
  M.fichaDato(ctx, 360, 800, 640, [
    'ESTO ESTÁ DOCUMENTADO',
    'Sale en la prensa cada año',
  ], { size: 30, acento: '#6ee7a0' });
}

// -------------------------- 13. al muerto se le cuida
function seLeCuida(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: false, arbol: false, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 620);
  M.tumba(ctx, 384, Y1, 1.95, { cruz: 'buena', flores: true });
  M.velon(ctx, 124, Y1, 1.8, t, 1);
  ctx.restore();
  P.labelChip(ctx, 'AL MUERTO SE LE CUIDA', 360, 290, { size: 34 });
  P.vignette(ctx, W, H, 0.44);
}

// -------------------------- 14. la cruz es la que lleva el nombre
function laCruzElNombre(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, arbol: false, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.14, 360, 600);
  M.cruzMadera(ctx, 360, Y1, 3.1, { estado: 'buena', nombre: 'MAMÁ', glow: true });
  ctx.restore();
  P.labelChip(ctx, 'LA CRUZ LLEVA SU NOMBRE', 360, 280, { size: 32, bg: 'rgba(255,216,77,0.95)', fg: '#1c1030' });
  P.fog(ctx, W, H, t, 0.1);
  P.vignette(ctx, W, H, 0.5);
}

// -------------------------- 15. Andrea se aparta del rezo
function seAparta(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: false, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 420, 660);
  M.fosa(ctx, 120, Y1, 1.1);
  M.dolientes(ctx, [72, 168, 256], Y1 + 6, 1.05, t);
  M.andrea(ctx, { x: 532, y: Y1 + 10, s: 1.95, pose: 'walk', mood: 'sad', t });
  ctx.restore();
  P.labelChip(ctx, 'ANDREA SE APARTA', 360, 280, { size: 34 });
  P.vignette(ctx, W, H, 0.45);
}

// -------------------------- 16. la tumba de su mamá
function tumbaDeMama(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: false, arbol: false, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 640);
  M.tumba(ctx, 254, Y1, 1.7, { cruz: 'falta' });
  M.andrea(ctx, { x: 556, y: Y1 + 8, s: 1.95, mood: 'sad', t });
  ctx.restore();
  P.labelChip(ctx, 'LA TUMBA DE SU MAMÁ', 360, 212, { size: 34 });
  P.labelChip(ctx, 'murió hace tres años', 360, 290, { size: 28 });
  P.vignette(ctx, W, H, 0.45);
}

// -------------------------- 17. la cruz no está
function noEstaLaCruz(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: false, arbol: false, casas: false });
  const sh = Math.sin(lt * 26) * (lt < 0.5 ? 5 : 0);
  ctx.save();
  ctx.translate(sh, 0);
  pushIn(ctx, lt, d, 1.04, 1.16, 360, 640);
  M.tumba(ctx, 360, Y1, 2.15, { cruz: 'falta', glow: true });
  ctx.restore();
  P.labelChip(ctx, 'NO ESTÁ', 360, 290, { size: 48, bg: 'rgba(192,52,44,0.96)' });
  P.vignette(ctx, W, H, 0.5);
}

// -------------------------- 18. solo queda el hueco
function soloElHueco(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: false, arbol: false, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.12, 1.3, 360, 760);
  M.tumba(ctx, 360, Y1, 2.3, { cruz: 'ninguna' });
  M.cruzMadera(ctx, 360, Y1 - 104, 2.4, { estado: 'falta' });
  ctx.restore();
  P.labelChip(ctx, 'EL HUECO EN LA TIERRA', 360, 280, { size: 34 });
  P.fog(ctx, W, H, t, 0.1);
  P.vignette(ctx, W, H, 0.5);
}

// -------------------------- 19. la tumba de al lado
function tumbaDeAlLado(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: false, arbol: true, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 440, 640);
  M.tumba(ctx, 158, Y1, 1.45, { cruz: 'falta' });
  M.tumba(ctx, 498, Y1, 1.65, { cruz: 'vieja', sucia: true });
  ctx.restore();
  P.labelChip(ctx, 'LA TUMBA DE AL LADO', 360, 270, { size: 34 });
  P.vignette(ctx, W, H, 0.48);
}

// -------------------------- 20. sin flores, sin nadie
function sinFloresSinNadie(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, arbol: true, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.18, 360, 660);
  M.tumba(ctx, 360, Y1, 2.1, { cruz: 'vieja', sucia: true });
  ctx.restore();
  const k1 = ease(clamp(lt / 0.5, 0, 1)), k2 = ease(clamp((lt - 1.1) / 0.5, 0, 1));
  ctx.save(); ctx.globalAlpha = k1;
  P.labelChip(ctx, 'SIN FLORES', 360, 206, { size: 34, bg: 'rgba(192,52,44,0.95)' });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = k2;
  P.labelChip(ctx, 'SIN NADIE', 360, 286, { size: 34, bg: 'rgba(192,52,44,0.95)' });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.15);
  P.vignette(ctx, W, H, 0.55);
}

// -------------------------- 21. la tumba que nadie tocaba
function nadieLaTocaba(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, arbol: false, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 400, 620);
  filaTumbas(ctx, Y2, 0.56, { xs: [86, 240, 622], flores: true });
  M.tumba(ctx, 396, Y1, 1.85, { cruz: 'vieja', sucia: true, glow: true });
  ctx.restore();
  P.labelChip(ctx, 'LA ÚNICA QUE NADIE TOCABA', 360, 280, { size: 31, bg: 'rgba(192,52,44,0.95)' });
  P.fog(ctx, W, H, t, 0.17);
  P.vignette(ctx, W, H, 0.56);
}

// -------------------------- 22. lo único que Andrea piensa
function soloPiensa(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, arbol: false, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.12, 360, 600);
  M.andrea(ctx, { x: 360, y: Y1 + 14, s: 2.6, mood: 'sad', t });
  ctx.restore();
  P.labelChip(ctx, 'SU MAMÁ NO PUEDE QUEDARSE', 360, 196, { size: 29 });
  P.labelChip(ctx, 'SIN NOMBRE', 360, 274, { size: 36, bg: 'rgba(255,216,77,0.95)', fg: '#1c1030' });
  P.fog(ctx, W, H, t, 0.12);
  P.vignette(ctx, W, H, 0.5);
}

// -------------------------- 23. la mano en la cruz
function laManoEnLaCruz(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, arbol: false, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.12, 1.28, 360, 720);
  M.tumba(ctx, 252, Y1, 1.9, { cruz: 'vieja', sucia: true });
  M.andrea(ctx, { x: 492, y: Y1 + 12, s: 2.2, pose: 'alcanzaIzq', mood: 'fear', t });
  ctx.restore();
  P.labelChip(ctx, 'YA TIENE LA MANO ENCIMA', 360, 206, { size: 32, bg: 'rgba(192,52,44,0.96)' });
  P.fog(ctx, W, H, t, 0.18);
  P.vignette(ctx, W, H, 0.58);
}

// -------------------------- 24. ¿qué hace?
function queHace(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, arbol: true, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 620);
  M.tumba(ctx, 262, Y1, 1.8, { cruz: 'vieja', sucia: true });
  M.andrea(ctx, { x: 500, y: Y1 + 10, s: 2.05, pose: 'alcanzaIzq', mood: 'fear', t });
  ctx.restore();
  ctx.fillStyle = 'rgba(18,10,36,0.55)'; ctx.fillRect(0, 0, W, H);
  const k = ease(clamp(lt / 0.4, 0, 1));
  ctx.save(); ctx.globalAlpha = k;
  P.labelChip(ctx, '¿QUÉ HACE ANDREA?', 360, 260, { size: 44, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.14);
  P.vignette(ctx, W, H, 0.5);
}

// ---------------- botones A y B, salen con la elección y se quedan
function botonesAB(ctx, kA, kB) {
  if (kA > 0.01) {
    ctx.save(); ctx.globalAlpha = kA;
    ctx.translate(0, (1 - kA) * 30);
    tarjeta(ctx, 360, 1108, 644, 'A', 'Arranca esa cruz', '#d4493f');
    ctx.restore();
  }
  if (kB > 0.01) {
    ctx.save(); ctx.globalAlpha = kB;
    ctx.translate(0, (1 - kB) * 30);
    tarjeta(ctx, 360, 1214, 644, 'B', 'Busca a su papá', '#3f7fc4');
    ctx.restore();
  }
}

function tarjeta(ctx, x, y, w, letra, texto, badge) {
  const h = 88;
  ctx.beginPath(); A.rr(ctx, x - w / 2, y - h / 2, w, h, 20);
  A.fs(ctx, 'rgba(20,12,40,0.95)', 4);
  ctx.beginPath(); A.rr(ctx, x - w / 2 + 14, y - 30, 60, 60, 16);
  A.fs(ctx, badge, 0);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 38px Poppins'; ctx.fillStyle = '#ffffff';
  ctx.fillText(letra, x - w / 2 + 44, y + 1);
  ctx.textAlign = 'left';
  ctx.font = '700 34px Poppins';
  ctx.fillText(texto, x - w / 2 + 94, y + 1);
  ctx.textAlign = 'center';
}

// -------------------------- 25. opción A
function opcionA(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, arbol: false, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 330, 600);
  M.tumba(ctx, 248, Y1 - 60, 1.55, { cruz: 'vieja', sucia: true });
  M.andrea(ctx, { x: 508, y: Y1 - 52, s: 1.8, pose: 'alcanzaIzq', mood: 'fear', t });
  ctx.restore();
  botonesAB(ctx, ease(clamp(lt / 0.4, 0, 1)), 0);
  P.fog(ctx, W, H, t, 0.13);
  P.vignette(ctx, W, H, 0.52);
}

// -------------------------- 26. opción B
function opcionB(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, arbol: false, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 400, 620);
  M.tumba(ctx, 150, Y1 - 60, 1.3, { cruz: 'vieja', sucia: true });
  M.dolientes(ctx, [566, 650], Y1 - 52, 1.0, t);
  M.andrea(ctx, { x: 386, y: Y1 - 52, s: 1.7, pose: 'walk', mood: 'sad', t });
  ctx.restore();
  botonesAB(ctx, 1, ease(clamp(lt / 0.4, 0, 1)));
  P.fog(ctx, W, H, t, 0.13);
  P.vignette(ctx, W, H, 0.52);
}

// -------------------------- 27. las tres llamadas
function filaLlamada(ctx, x, y, w, icono, titulo, sub, k) {
  if (k <= 0.01) return;
  ctx.save(); ctx.globalAlpha = k;
  ctx.translate(0, (1 - k) * 22);
  ctx.beginPath(); A.rr(ctx, x - w / 2, y - 52, w, 104, 22);
  A.fs(ctx, 'rgba(20,12,40,0.93)', 4);
  // icono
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
  ctx.font = '700 34px Poppins'; ctx.fillStyle = '#ffffff';
  ctx.fillText(titulo, x - w / 2 + 104, y - 16);
  ctx.font = '700 25px Poppins'; ctx.fillStyle = 'rgba(226,216,255,0.85)';
  ctx.fillText(sub, x - w / 2 + 104, y + 20);
  ctx.textAlign = 'center';
  ctx.restore();
}

function llamadas(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, arbol: true, casas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.04, 360, 640);
  M.tumba(ctx, 256, Y1 - 60, 1.5, { cruz: 'vieja', sucia: true });
  M.andrea(ctx, { x: 512, y: Y1 - 52, s: 1.75, pose: 'alcanzaIzq', mood: 'fear', t });
  ctx.restore();
  ctx.fillStyle = 'rgba(18,10,36,0.66)'; ctx.fillRect(0, 0, W, H);
  filaLlamada(ctx, 360, 250, 620, 'bocadillo', 'COMENTA A o B', 'tu voto decide la parte 2',
    ease(clamp(lt / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 390, 620, 'flecha', 'MÁNDASELO', 'al que le lleva flores a alguien',
    ease(clamp((lt - 3.6) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 530, 620, 'mas', 'SÍGUEME', 'esta leyenda acaba de empezar',
    ease(clamp((lt - 6.2) / 0.5, 0, 1)));
  botonesAB(ctx, 1, 1);
  P.vignette(ctx, W, H, 0.42);
}

// ------------------------------------------------------------- montaje
const SHOTS = [
  { a: 0.00,  b: 4.79,  f: gancho,           chip: null },
  { a: 4.79,  b: 8.07,  f: tumbaSinNombre,   chip: null },
  { a: 8.07,  b: 11.50, f: reglaViejos,      chip: 'LEYENDA' },
  { a: 11.50, b: 14.95, f: vieneABuscarla,   chip: 'LEYENDA' },
  { a: 14.95, b: 19.67, f: mapaMoca,         chip: 'DATO REAL' },
  { a: 19.67, b: 23.03, f: presentaAndrea,   chip: null },
  { a: 23.03, b: 25.59, f: entierroAbuelo,   chip: null },
  { a: 25.59, b: 29.43, f: noSeDejaSola,     chip: null },
  { a: 29.43, b: 33.10, f: dosDeNoviembre,   chip: 'DATO REAL' },
  { a: 33.10, b: 37.11, f: cubetasBrochas,   chip: 'DATO REAL' },
  { a: 37.11, b: 40.63, f: lavanPintan,      chip: 'DATO REAL' },
  { a: 40.63, b: 44.07, f: enLaPrensa,       chip: 'DATO REAL' },
  { a: 44.07, b: 46.60, f: seLeCuida,        chip: null },
  { a: 46.60, b: 49.27, f: laCruzElNombre,   chip: null },
  { a: 49.27, b: 52.40, f: seAparta,         chip: null },
  { a: 52.40, b: 55.19, f: tumbaDeMama,      chip: null },
  { a: 55.19, b: 57.75, f: noEstaLaCruz,     chip: null },
  { a: 57.75, b: 62.47, f: soloElHueco,      chip: null },
  { a: 62.47, b: 65.40, f: tumbaDeAlLado,    chip: null },
  { a: 65.40, b: 68.31, f: sinFloresSinNadie,chip: null },
  { a: 68.31, b: 73.51, f: nadieLaTocaba,    chip: 'LEYENDA' },
  { a: 73.51, b: 78.79, f: soloPiensa,       chip: null },
  { a: 78.79, b: 81.35, f: laManoEnLaCruz,   chip: null },
  { a: 81.35, b: 82.87, f: queHace,          chip: null },
  { a: 82.87, b: 86.87, f: opcionA,          chip: null },
  { a: 86.87, b: 89.83, f: opcionB,          chip: null },
  { a: 89.83, b: 199.0, f: llamadas,         chip: null },
];

module.exports = { SHOTS, W, H, G };
