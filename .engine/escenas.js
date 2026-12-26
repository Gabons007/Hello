'use strict';
// Andrea, la de Moca — Parte 2: la advertencia del papá, el novenario
// y la puerta de atrás. Planos propios, ninguno reutilizado de la parte 1.
const A = require('./art.js');
const P = require('./props.js');
const M = require('./props_moca.js');
const N = require('./props_novenario.js');
const { C } = A;

const W = 720, H = 1280, G = 793;   // G = línea de suelo (62% de la altura)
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
function campoSanto(ctx, t, opt = {}) {
  (opt.noche ? M.nocheCementerio : M.atardecerCementerio)(ctx, W, H);
  const HOR = opt.hor == null ? 452 : opt.hor;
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

// Día nublado del entierro, sin la verja: patio del campo santo visto de cerca.
function campoDia(ctx, opt = {}) {
  M.diaNublado(ctx, W, H);
  const HOR = opt.hor == null ? 470 : opt.hor;
  P.mountain(ctx, 170, HOR, 480, 150, '#8275a8');
  P.mountain(ctx, 600, HOR, 400, 118, '#9387b5');
  if (opt.verja !== false) M.verjaCementerio(ctx, W, HOR, { h: 100, col: '#6a5c8c' });
  M.tierra(ctx, W, H, HOR, { col: '#7a5a46', grass: '#5c6d4a' });
  if (opt.arbol) M.arbolSeco(ctx, 650, HOR + 70, 0.95, { col: '#4e3f5e' });
}

// Pala de echar tierra.
function pala(ctx, x, yBase, s, rot) {
  ctx.save(); ctx.translate(x, yBase); ctx.rotate(rot || -0.5);
  ctx.beginPath(); A.rr(ctx, -6 * s, -120 * s, 12 * s, 96 * s, 5 * s); A.fs(ctx, '#9a6a3c', 4.5 * s);
  ctx.beginPath(); A.rr(ctx, -22 * s, -30 * s, 44 * s, 52 * s, 9 * s); A.fs(ctx, '#9aa2b1', 5 * s);
  ctx.restore();
}

// ----------------------------------------------------- 1. gancho (pregunta)
function gancho(ctx, t, lt, d) {
  campoDia(ctx, { arbol: true });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 300, 640);
  M.tumba(ctx, 262, Y1, 2.0, { cruz: 'vieja', sucia: true });
  M.andrea(ctx, { x: 552, y: Y1 + 8, s: 1.85, mood: 'surprise', t });
  ctx.restore();
  P.labelChip(ctx, 'LA TUMBA QUE NADIE TOCA', 360, 268, { size: 33, bg: 'rgba(192,52,44,0.95)' });
  P.vignette(ctx, W, H, 0.45);
}

// -------------------------------------------- 2. el papá prohíbe acercarse
function prohibeAcercarse(ctx, t, lt, d) {
  campoDia(ctx, { verja: false });
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.0, 360, 680);
  M.andrea(ctx, { x: 136, y: Y1 + 10, s: 1.5, mood: 'sad', t });
  A.person(ctx, { x: 436, y: Y1 + 10, s: 1.9, shirt: '#2f3a52', pants: '#22283a',
                  skin: C.skin[2], hair: '#241326', mood: 'angry', pose: 'point', t });
  ctx.restore();
  P.labelChip(ctx, 'SU PAPÁ', 466, 214, { size: 30, bg: 'rgba(255,216,77,0.95)', fg: '#1c1030' });
  P.labelChip(ctx, '«NI TE ACERQUES»', 360, 300, { size: 36, bg: 'rgba(192,52,44,0.95)' });
  P.vignette(ctx, W, H, 0.45);
}

// ----------------------------------------------- 3. quién es Andrea (de perfil)
function quienEsAndrea(ctx, t, lt, d) {
  campoDia(ctx, {});
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 400, 660);
  M.tumba(ctx, 120, Y2 + 30, 0.78, { cruz: 'buena', flores: true });
  M.tumba(ctx, 614, Y2 + 30, 0.78, { cruz: 'buena' });
  M.andrea(ctx, { x: 372, y: Y1 + 10, s: 2.5, mood: 'sad', t });
  ctx.restore();
  P.labelChip(ctx, 'ANDREA', 360, 206, { size: 44, bg: 'rgba(255,216,77,0.95)', fg: '#1c1030' });
  P.labelChip(ctx, '10 años', 360, 286, { size: 30 });
  P.vignette(ctx, W, H, 0.42);
}

// --------------------------------------------------- 4. dónde queda: el Cibao
function elCibao(ctx, t, lt, d) {
  M.diaNublado(ctx, W, H);
  const HOR = 520;
  P.mountain(ctx, 110, HOR, 520, 210, '#6f6296');
  P.mountain(ctx, 420, HOR, 460, 178, '#7d6fa3');
  P.mountain(ctx, 660, HOR, 380, 150, '#8a7cae');
  M.tierra(ctx, W, H, HOR, { col: '#7d6248', grass: '#5f7149' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 700);
  M.casaCampo(ctx, 168, Y2 + 70, 0.92, { col: '#6a5a8e', techo: '#8a4a52' });
  M.casaCampo(ctx, 436, Y2 + 96, 1.12, { col: '#5e4f7e', techo: '#7a4047' });
  M.casaCampo(ctx, 646, Y2 + 60, 0.78, { col: '#6f5f93', techo: '#8a4a52' });
  ctx.restore();
  P.labelChip(ctx, 'MOCA', 360, 212, { size: 44, bg: 'rgba(255,216,77,0.95)', fg: '#1c1030' });
  P.labelChip(ctx, 'en el Cibao, al norte del país', 360, 292, { size: 28 });
  P.vignette(ctx, W, H, 0.38);
}

// ------------------------------------------- 5. el entierro, de cerca
function echandoTierra(ctx, t, lt, d) {
  campoDia(ctx, { verja: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 300, 700);
  M.fosa(ctx, 236, Y1 + 8, 1.5, { ataud: true });
  M.dolientes(ctx, [596, 672], Y1 + 10, 1.15, t);
  A.person(ctx, { x: 452, y: Y1 + 10, s: 1.8, shirt: '#2f3a52', pants: '#22283a',
                  skin: C.skin[2], hair: '#241326', mood: 'sad', pose: 'point', t });
  pala(ctx, 356, Y1 + 6, 1.15, -0.42);
  ctx.restore();
  P.labelChip(ctx, 'HOY ENTERRARON AL ABUELO', 360, 272, { size: 31 });
  P.vignette(ctx, W, H, 0.45);
}

// --------------------------------- 6. la tumba de la mamá se quedó sin cruz
function seQuedoSinCruz(ctx, t, lt, d) {
  campoDia(ctx, { verja: false });
  ctx.save(); pushIn(ctx, lt, d, 1.1, 1.26, 360, 760);
  M.tumba(ctx, 360, Y1, 2.25, { cruz: 'falta', glow: true });
  ctx.restore();
  P.labelChip(ctx, 'LA TUMBA DE SU MAMÁ', 360, 212, { size: 33 });
  P.labelChip(ctx, 'SE QUEDÓ SIN CRUZ', 360, 292, { size: 36, bg: 'rgba(192,52,44,0.96)' });
  P.vignette(ctx, W, H, 0.48);
}

// ----------------------------------------------------- 7. ganó la opción B
function ganoLaB(ctx, t, lt, d) {
  campoDia(ctx, { verja: false, arbol: true });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.04, 360, 680);
  M.tumba(ctx, 164, Y1, 1.2, { cruz: 'falta' });
  M.andrea(ctx, { x: 420, y: Y1 + 10, s: 1.9, pose: 'walk', mood: 'sad', t });
  ctx.restore();
  ctx.fillStyle = 'rgba(18,10,36,0.6)'; ctx.fillRect(0, 0, W, H);
  const k = ease(clamp(lt / 0.45, 0, 1));
  ctx.save(); ctx.globalAlpha = k;
  P.labelChip(ctx, 'USTEDES VOTARON', 360, 214, { size: 32 });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = ease(clamp((lt - 0.7) / 0.45, 0, 1));
  tarjeta(ctx, 360, 320, 600, 'B', 'Buscar a su papá', '#3f7fc4', true);
  ctx.restore();
  P.vignette(ctx, W, H, 0.4);
}

// ------------------------------------------ 8. Andrea se lo dice a su papá
function seLoDice(ctx, t, lt, d) {
  campoDia(ctx, { verja: false });
  ctx.save(); pushIn(ctx, lt, d, 1.02, 1.09, 400, 740);
  M.fosa(ctx, 112, Y1 + 6, 1.0);
  A.person(ctx, { x: 318, y: Y1 + 10, s: 2.05, shirt: '#2f3a52', pants: '#22283a',
                  skin: C.skin[2], hair: '#241326', mood: 'sad', pose: 'stand', t });
  M.andrea(ctx, { x: 536, y: Y1 + 10, s: 1.9, pose: 'alcanzaIzq', mood: 'sad', t });
  ctx.restore();
  P.labelChip(ctx, 'SE LO DICE', 360, 182, { size: 36 });
  P.vignette(ctx, W, H, 0.45);
}

// ---------------------------------- 9. lo único que el papá le advierte
function laAdvertencia(ctx, t, lt, d) {
  campoDia(ctx, { verja: false, arbol: true });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 400, 700);
  M.tumba(ctx, 106, Y2 + 54, 1.0, { cruz: 'vieja', sucia: true });
  A.person(ctx, { x: 374, y: Y1 + 10, s: 2.0, shirt: '#2f3a52', pants: '#22283a',
                  skin: C.skin[2], hair: '#241326', mood: 'angry', pose: 'point', t });
  M.andrea(ctx, { x: 622, y: Y1 + 10, s: 1.55, mood: 'fear', t });
  ctx.restore();
  P.labelChip(ctx, 'LO ÚNICO QUE LE ADVIERTE', 360, 216, { size: 31 });
  P.labelChip(ctx, '«DE ESA, NI TE ACERQUES»', 360, 296, { size: 31, bg: 'rgba(192,52,44,0.95)' });
  P.vignette(ctx, W, H, 0.46);
}

// --------------------------------------------- 10. la tumba vieja de al lado
function laTumbaVieja(ctx, t, lt, d) {
  campoDia(ctx, { verja: true, arbol: true });
  ctx.save(); pushIn(ctx, lt, d, 1.02, 1.14, 330, 700);
  M.tumba(ctx, 318, Y1, 2.05, { cruz: 'vieja', sucia: true, glow: true });
  ctx.restore();
  P.labelChip(ctx, 'LA TUMBA VIEJA DE AL LADO', 360, 274, { size: 31 });
  P.vignette(ctx, W, H, 0.5);
}

// ------------------------------------------------ 11. ¿y por qué de esa no?
function porQueDeEsaNo(ctx, t, lt, d) {
  campoDia(ctx, { verja: false });
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.18, 360, 700);
  M.andrea(ctx, { x: 360, y: Y1 + 16, s: 2.9, mood: 'surprise', t });
  ctx.restore();
  ctx.fillStyle = 'rgba(18,10,36,0.42)'; ctx.fillRect(0, 0, W, H);
  P.labelChip(ctx, '¿Y POR QUÉ DE ESA NO?', 360, 280, { size: 38,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.5);
}

// ---------------------------------------------------- 12. esa tumba no tiene nombre
function sinNombre(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, casas: false, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.18, 360, 680);
  M.cruzMadera(ctx, 360, Y1, 3.0, { estado: 'vieja', placaVacia: true, glow: true });
  ctx.restore();
  P.labelChip(ctx, 'SIN NOMBRE', 360, 284, { size: 44, bg: 'rgba(192,52,44,0.96)' });
  P.fog(ctx, W, H, t, 0.14);
  P.vignette(ctx, W, H, 0.54);
}

// ---------------------------------------------------- 13. nadie la limpia
function nadieLaLimpia(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, casas: false, arbol: true });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 330, 700);
  M.tumba(ctx, 300, Y1, 1.9, { cruz: 'vieja', sucia: true });
  // la cubeta volcada y la brocha seca, lejos y sin usar
  ctx.save();
  ctx.translate(596, Y1); ctx.rotate(1.35); ctx.translate(-596, -Y1);
  M.cubeta(ctx, 596, Y1, 1.25);
  ctx.restore();
  M.brocha(ctx, 520, Y1 + 4, 1.4, 1.5);
  ctx.restore();
  P.labelChip(ctx, 'NADIE LA LIMPIA', 360, 282, { size: 38, bg: 'rgba(192,52,44,0.96)' });
  P.fog(ctx, W, H, t, 0.16);
  P.vignette(ctx, W, H, 0.55);
}

// ------------------------------------------------- 14. la regla: devolverla en la mano
function laRegla(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, casas: false, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 380, 680);
  M.tumba(ctx, 238, Y1, 1.6, { cruz: 'ninguna' });
  M.andrea(ctx, { x: 500, y: Y1 + 10, s: 2.0, pose: 'alcanzaIzq', mood: 'fear', t });
  // la cruz en la mano, saliendo hacia la tumba
  M.cruzMadera(ctx, 352, Y1 - 150, 1.5, { estado: 'vieja', rot: -0.5 });
  ctx.restore();
  M.fichaDato(ctx, 360, 250, 640, [
    'LA REGLA QUE CUENTAN',
    'Se devuelve con la propia mano',
  ], { size: 30 });
  P.fog(ctx, W, H, t, 0.14);
  P.vignette(ctx, W, H, 0.52);
}

// ---------------------------------------- 15. si no, la viene a buscar
function laVieneABuscar(ctx, t, lt, d) {
  M.nocheCementerio(ctx, W, H);
  const HOR = 468;
  P.mountain(ctx, 150, HOR, 470, 150, '#241a44');
  M.tierra(ctx, W, H, HOR, { col: '#4a3326', grass: '#3b4a30' });
  N.camino(ctx, W, HOR, H, { col: '#5d4232' });
  const k = ease(clamp(lt / Math.max(d, 0.01), 0, 1));
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 360, 700);
  N.casaNoche(ctx, 364, HOR + 96, 0.9, t);
  N.figuraSombra(ctx, 360, 906 + 118 * k, 1.1 + 0.5 * k, k);
  ctx.restore();
  P.labelChip(ctx, 'SI NO, LA VIENE A BUSCAR', 360, 284, { size: 34, bg: 'rgba(192,52,44,0.96)' });
  P.fog(ctx, W, H, t, 0.2);
  P.vignette(ctx, W, H, 0.58);
}

// ------------------------------------------------- 16. dato real: el novenario
function elNovenario(ctx, t, lt, d) {
  M.nocheCementerio(ctx, W, H);
  const HOR = 560;
  M.tierra(ctx, W, H, HOR, { col: '#4e3a2c', grass: '#415235' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 640);
  N.casaNoche(ctx, 360, HOR + 60, 0.86, t);
  ctx.restore();
  M.fichaDato(ctx, 360, 250, 650, [
    'EL NOVENARIO',
    'Al enterrar a alguien, la familia',
    'reza nueve días seguidos',
  ], { size: 29, acento: '#6ee7a0' });
  P.vignette(ctx, W, H, 0.42);
}

// ------------------------------------------------- 17. nueve noches seguidas
function nueveNoches(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 646, {});
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 720);
  N.rosario(ctx, 360, 456, 1.4);
  N.nueveVelones(ctx, 372, Y1 + 6, 1.06, t, 1);
  ctx.restore();
  M.fichaDato(ctx, 360, 250, 620, [
    'NUEVE DÍAS SEGUIDOS',
    'Esta es la primera noche',
  ], { size: 30, acento: '#6ee7a0' });
  P.vignette(ctx, W, H, 0.44);
}

// ------------------------------------- 18. se reza en voz alta y se da de comer
function rezoYComida(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 540, {});
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 740);
  N.mesaComida(ctx, 574, Y1 + 24, 1.25);
  N.rezadores(ctx, [78, 192, 306, 420], Y1 + 24, 1.9, t);
  M.velon(ctx, 668, Y1 + 20, 1.7, t, 1);
  ctx.restore();
  P.labelChip(ctx, 'SE REZA EN VOZ ALTA', 360, 214, { size: 32, bg: 'rgba(110,231,160,0.92)', fg: '#1c1030' });
  P.labelChip(ctx, 'Y SE DA DE COMER', 360, 294, { size: 32 });
  P.vignette(ctx, W, H, 0.44);
}

// ------------------------------------------------- 19. hoy sigue igual
function sigueIgual(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 640, { pared: '#53426e' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 660);
  N.rosario(ctx, 360, 560, 2.2);
  ctx.restore();
  M.fichaDato(ctx, 360, 250, 620, [
    'HOY SE SIGUE HACIENDO IGUAL',
  ], { size: 32, acento: '#6ee7a0' });
  P.vignette(ctx, W, H, 0.44);
}

// ------------------------------- 20. la casa llena de gente, primera noche
function casaLlena(ctx, t, lt, d) {
  M.nocheCementerio(ctx, W, H);
  const HOR = 540;
  P.mountain(ctx, 130, HOR, 460, 140, '#241a44');
  M.tierra(ctx, W, H, HOR, { col: '#4a3326', grass: '#3b4a30' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 720);
  N.casaNoche(ctx, 356, Y1 + 10, 1.3, t);
  N.rezadores(ctx, [86, 646], Y1 + 20, 1.15, t);
  ctx.restore();
  P.labelChip(ctx, 'LA PRIMERA DE LAS NUEVE NOCHES', 360, 268, { size: 28 });
  P.fog(ctx, W, H, t, 0.14);
  P.vignette(ctx, W, H, 0.5);
}

// ---------------------------------------- 21. nadie la vio salir
function nadieLaVioSalir(ctx, t, lt, d) {
  M.atardecerCementerio(ctx, W, H);
  const HOR = 486;
  P.mountain(ctx, 160, HOR, 470, 150, '#4a3663');
  M.verjaCementerio(ctx, W, HOR, { h: 112, col: '#43375f' });
  M.tierra(ctx, W, H, HOR, { col: '#6a4a3a', grass: '#4a5c3c' });
  N.camino(ctx, W, HOR, H, { col: '#7a5a44', ancho: 260 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 360, 760);
  N.casaNoche(ctx, 96, HOR + 26, 0.42, t);
  M.andrea(ctx, { x: 372, y: Y1 + 14, s: 2.3, pose: 'walk', mood: 'fear', t });
  ctx.restore();
  P.labelChip(ctx, 'NADIE LA VIO SALIR', 360, 272, { size: 36, bg: 'rgba(192,52,44,0.95)' });
  P.fog(ctx, W, H, t, 0.12);
  P.vignette(ctx, W, H, 0.5);
}

// ---------------------------------------- 22. arranca la cruz vieja
function arrancaLaCruz(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, casas: false, arbol: true });
  const k = ease(clamp(lt / Math.max(d, 0.01), 0, 1));
  ctx.save(); pushIn(ctx, lt, d, 1.08, 1.22, 340, 740);
  M.tumba(ctx, 262, Y1, 1.75, { cruz: 'ninguna' });
  M.cruzMadera(ctx, 262, Y1 - 104 - 56 * k, 1.9, { estado: 'vieja', rot: -0.12 - 0.16 * k });
  M.andrea(ctx, { x: 520, y: Y1 + 12, s: 2.15, pose: 'alcanzaIzq', mood: 'fear', t });
  ctx.restore();
  P.labelChip(ctx, 'SALIÓ COMO SI ESTUVIERA FLOJA', 360, 274, { size: 28, bg: 'rgba(192,52,44,0.95)' });
  P.fog(ctx, W, H, t, 0.18);
  P.vignette(ctx, W, H, 0.56);
}

// ---------------------------------------- 23. la clava en la tumba de su mamá
function laClava(ctx, t, lt, d) {
  campoSanto(ctx, t, { noche: true, casas: false, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.2, 360, 720);
  M.tumba(ctx, 360, Y1, 2.0, { cruz: 'ninguna' });
  M.cruzMadera(ctx, 360, Y1 - 92, 2.4, { estado: 'vieja', glow: true });
  ctx.restore();
  P.labelChip(ctx, 'LA CRUZ DEL VECINO', 360, 212, { size: 32, bg: 'rgba(255,216,77,0.95)', fg: '#1c1030' });
  P.labelChip(ctx, 'EN LA TUMBA DE SU MAMÁ', 360, 292, { size: 31 });
  P.fog(ctx, W, H, t, 0.16);
  P.vignette(ctx, W, H, 0.55);
}

// ---------------------------------------- 24. tocan la puerta de atrás
function tocanLaPuerta(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 660, { pared: '#3e3057', top: '#261c3c' });
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.16, 360, 700);
  N.puerta(ctx, 360, Y1, 1.5, { abierta: 0 });
  N.golpes(ctx, 470, Y1 - 240, 1.5, t, ease(clamp((lt - 0.3) / 0.4, 0, 1)));
  ctx.restore();
  P.labelChip(ctx, 'TOCAN LA PUERTA DE ATRÁS', 360, 276, { size: 32, bg: 'rgba(192,52,44,0.96)' });
  P.fog(ctx, W, H, t, 0.1);
  P.vignette(ctx, W, H, 0.55);
}

// ---------------------------------------- 25. solo Andrea lo oye
function soloEllaLoOye(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 600, {});
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 720);
  N.rezadores(ctx, [66, 150, 234, 318, 402, 486, 654], Y1 + 12, 1.35, t);
  N.rezadores(ctx, [108, 192, 276, 360, 444, 612], Y2 + 86, 0.95, t);
  M.andrea(ctx, { x: 566, y: Y1 + 12, s: 1.85, mood: 'fear', t, flip: true });
  ctx.restore();
  P.labelChip(ctx, 'TREINTA PERSONAS REZANDO', 360, 214, { size: 31 });
  P.labelChip(ctx, 'SOLO ELLA LO OYE', 360, 294, { size: 36, bg: 'rgba(192,52,44,0.96)' });
  P.vignette(ctx, W, H, 0.5);
}

// ---------------- botones A y B, salen con la elección y se quedan
function tarjeta(ctx, x, y, w, letra, texto, badge, ganadora) {
  const h = 88;
  ctx.beginPath(); A.rr(ctx, x - w / 2, y - h / 2, w, h, 20);
  A.fs(ctx, ganadora ? 'rgba(36,70,46,0.96)' : 'rgba(20,12,40,0.95)', 4);
  ctx.beginPath(); A.rr(ctx, x - w / 2 + 14, y - 30, 60, 60, 16);
  A.fs(ctx, badge, 0);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 38px Poppins'; ctx.fillStyle = '#ffffff';
  ctx.fillText(letra, x - w / 2 + 44, y + 1);
  ctx.textAlign = 'left';
  ctx.font = '700 32px Poppins';
  ctx.fillText(texto, x - w / 2 + 94, y + 1);
  ctx.textAlign = 'center';
}

function botonesAB(ctx, kA, kB) {
  if (kA > 0.01) {
    ctx.save(); ctx.globalAlpha = kA;
    ctx.translate(0, (1 - kA) * 30);
    tarjeta(ctx, 360, 1090, 644, 'A', 'Andrea abre esa puerta', '#d4493f');
    ctx.restore();
  }
  if (kB > 0.01) {
    ctx.save(); ctx.globalAlpha = kB;
    ctx.translate(0, (1 - kB) * 30);
    tarjeta(ctx, 360, 1205, 644, 'B', 'Andrea se lo cuenta a su papá', '#3f7fc4');
    ctx.restore();
  }
}

// ---------------------------------------- 26. ¿qué hace? + opción A
function opcionA(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 620, { pared: '#3e3057', top: '#261c3c' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 600);
  N.puerta(ctx, 236, Y1 - 120, 1.1, { abierta: 0 });
  N.golpes(ctx, 316, Y1 - 300, 1.1, t, 1);
  M.andrea(ctx, { x: 532, y: Y1 - 112, s: 1.7, mood: 'fear', t, flip: true });
  ctx.restore();
  ctx.fillStyle = 'rgba(18,10,36,0.5)'; ctx.fillRect(0, 0, W, H);
  P.labelChip(ctx, '¿QUÉ HACE ANDREA?', 360, 250, { size: 42,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  botonesAB(ctx, ease(clamp((lt - 1.2) / 0.4, 0, 1)), 0);
  P.vignette(ctx, W, H, 0.5);
}

// ---------------------------------------- 27. opción B
function opcionB(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 620, { pared: '#3e3057', top: '#261c3c' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 600);
  N.rezadores(ctx, [88, 176], Y1 - 112, 1.1, t);
  A.person(ctx, { x: 486, y: Y1 - 112, s: 1.7, shirt: '#2f3a52', pants: '#22283a',
                  skin: C.skin[2], hair: '#241326', mood: 'calm', pose: 'stand', t });
  M.andrea(ctx, { x: 320, y: Y1 - 112, s: 1.45, pose: 'alcanza', mood: 'sad', t });
  ctx.restore();
  ctx.fillStyle = 'rgba(18,10,36,0.5)'; ctx.fillRect(0, 0, W, H);
  P.labelChip(ctx, '¿QUÉ HACE ANDREA?', 360, 250, { size: 42,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  botonesAB(ctx, 1, ease(clamp(lt / 0.4, 0, 1)));
  P.vignette(ctx, W, H, 0.5);
}

// ---------------------------------------- 28. las tres llamadas
function filaLlamada(ctx, x, y, w, icono, titulo, sub, k) {
  if (k <= 0.01) return;
  ctx.save(); ctx.globalAlpha = k;
  ctx.translate(0, (1 - k) * 22);
  ctx.beginPath(); A.rr(ctx, x - w / 2, y - 52, w, 104, 22);
  A.fs(ctx, 'rgba(20,12,40,0.93)', 4);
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
  N.interiorCasa(ctx, W, H, 620, { pared: '#3e3057', top: '#261c3c' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.04, 360, 600);
  N.puerta(ctx, 250, Y1 - 120, 1.05, { abierta: 0 });
  N.golpes(ctx, 326, Y1 - 290, 1.05, t, 1);
  M.andrea(ctx, { x: 544, y: Y1 - 112, s: 1.6, mood: 'fear', t, flip: true });
  ctx.restore();
  ctx.fillStyle = 'rgba(18,10,36,0.68)'; ctx.fillRect(0, 0, W, H);
  filaLlamada(ctx, 360, 236, 620, 'bocadillo', 'COMENTA A o B', 'tu voto decide la parte 3',
    ease(clamp(lt / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 376, 620, 'flecha', 'MÁNDASELO', 'al que no abriría esa puerta',
    ease(clamp((lt - 3.9) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 516, 620, 'mas', 'SÍGUEME', 'mañana se sabe quién tocó',
    ease(clamp((lt - 5.9) / 0.5, 0, 1)));
  botonesAB(ctx, 1, 1);
  P.vignette(ctx, W, H, 0.42);
}

// ------------------------------------------------------------- montaje
const SHOTS = [
  { a: 0.00,  b: 4.95,  f: gancho,          chip: null },
  { a: 4.95,  b: 9.05,  f: prohibeAcercarse,chip: null },
  { a: 9.05,  b: 11.60, f: quienEsAndrea,   chip: 'LEYENDA' },
  { a: 11.60, b: 13.15, f: elCibao,         chip: 'LEYENDA' },
  { a: 13.15, b: 16.00, f: echandoTierra,   chip: null },
  { a: 16.00, b: 18.70, f: seQuedoSinCruz,  chip: null },
  { a: 18.70, b: 22.15, f: ganoLaB,         chip: null },
  { a: 22.15, b: 25.60, f: seLoDice,        chip: null },
  { a: 25.60, b: 29.00, f: laAdvertencia,   chip: null },
  { a: 29.00, b: 32.30, f: laTumbaVieja,    chip: null },
  { a: 32.30, b: 34.05, f: porQueDeEsaNo,   chip: null },
  { a: 34.05, b: 36.80, f: sinNombre,       chip: 'LEYENDA' },
  { a: 36.80, b: 39.25, f: nadieLaLimpia,   chip: 'LEYENDA' },
  { a: 39.25, b: 42.60, f: laRegla,         chip: 'LEYENDA' },
  { a: 42.60, b: 45.95, f: laVieneABuscar,  chip: 'LEYENDA' },
  { a: 45.95, b: 49.30, f: elNovenario,     chip: 'DATO REAL' },
  { a: 49.30, b: 52.05, f: nueveNoches,     chip: 'DATO REAL' },
  { a: 52.05, b: 55.95, f: rezoYComida,     chip: 'DATO REAL' },
  { a: 55.95, b: 57.85, f: sigueIgual,      chip: 'DATO REAL' },
  { a: 57.85, b: 62.60, f: casaLlena,       chip: 'LEYENDA' },
  { a: 62.60, b: 66.60, f: nadieLaVioSalir, chip: null },
  { a: 66.60, b: 68.60, f: arrancaLaCruz,   chip: null },
  { a: 68.60, b: 70.55, f: laClava,         chip: null },
  { a: 70.55, b: 74.25, f: tocanLaPuerta,   chip: null },
  { a: 74.25, b: 79.20, f: soloEllaLoOye,   chip: null },
  { a: 79.20, b: 83.90, f: opcionA,         chip: null },
  { a: 83.90, b: 87.75, f: opcionB,         chip: null },
  { a: 87.75, b: 199.0, f: llamadas,        chip: null },
];

module.exports = { SHOTS, W, H, G };
