'use strict';
// Andrea, la de Moca — Parte 3: la cruz vuelve sola.
// Planos propios de esta parte; ninguno repetido de la parte 1 ni de la 2.
const A = require('./art.js');
const P = require('./props.js');
const M = require('./props_moca.js');
const N = require('./props_novenario.js');
const Q = require('./props_moca_p3.js');
const { C } = A;

const W = 720, H = 1280, G = 793;   // G = línea de suelo (62% de la altura)
const Y1 = 824, Y2 = 648;
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function pushIn(ctx, lt, dur, from, to, cx, cy) {
  const k = from + (to - from) * ease(lt / Math.max(dur, 0.01));
  ctx.translate(cx == null ? W / 2 : cx, cy == null ? H * 0.42 : cy);
  ctx.scale(k, k);
  ctx.translate(-(cx == null ? W / 2 : cx), -(cy == null ? H * 0.42 : cy));
}

// ------------------------------------------------------------- fondos
function cementerioNoche(ctx, opt = {}) {
  M.nocheCementerio(ctx, W, H);
  const HOR = opt.hor == null ? 452 : opt.hor;
  P.mountain(ctx, 150, HOR, 460, 160, '#2b1e4e');
  P.mountain(ctx, 580, HOR, 400, 128, '#241a44');
  if (opt.verja !== false) M.verjaCementerio(ctx, W, HOR, { h: 108, col: '#3c3159' });
  M.tierra(ctx, W, H, HOR, opt.suelo || {});
  if (opt.arbol !== false) M.arbolSeco(ctx, 660, HOR + 78, 1.0, { col: '#2a1e38' });
}

function campoDia(ctx, opt = {}) {
  M.diaNublado(ctx, W, H);
  const HOR = opt.hor == null ? 470 : opt.hor;
  P.mountain(ctx, 170, HOR, 480, 150, '#8275a8');
  P.mountain(ctx, 600, HOR, 400, 118, '#9387b5');
  if (opt.verja !== false) M.verjaCementerio(ctx, W, HOR, { h: 100, col: '#6a5c8c' });
  M.tierra(ctx, W, H, HOR, { col: '#7a5a46', grass: '#5c6d4a' });
}

// rótulo de plano, siempre arriba para no tapar caras
function rot(ctx, texto, y, opt = {}) {
  P.labelChip(ctx, texto, 360, y == null ? 200 : y, Object.assign({ size: 36 }, opt));
}

// ============================================================ 1. GANCHO
// La cruz clavada en la tumba de la mamá, de noche. Plano sostenido.
function ganchoCruzClavada(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 470 });
  P.fog(ctx, W, H, t, 0.12);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.12, 360, 700);
  M.tumba(ctx, 360, Y1 + 30, 2.2, { cruz: 'vieja', glowCruz: true });
  ctx.restore();
  rot(ctx, 'ANOCHE, EN EL CEMENTERIO', 190);
  P.vignette(ctx, W, H, 0.5);
}

// ============================== 2. la misma cruz, en la puerta de la casa
function ahoraEnLaPuerta(ctx, t, lt, d) {
  Q.patioNoche(ctx, W, H, 560);
  ctx.save(); pushIn(ctx, lt, d, 1.14, 1.0, 300, 740);
  Q.paredTrasera(ctx, 360, 740, 1.0, { abierta: 0 });
  M.cruzMadera(ctx, 372, 768, 1.25, { estado: 'vieja', rot: 0.4, glow: true });
  ctx.restore();
  rot(ctx, 'LA MISMA CRUZ', 190, { bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.5);
}

// ========================== 3. Andrea abre y no hay nadie (desde el patio)
function abreYNoHayNadie(ctx, t, lt, d) {
  Q.patioNoche(ctx, W, H, 560);
  const ab = ease(clamp(lt / 1.1, 0, 1));
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 264, 720);
  Q.paredTrasera(ctx, 360, 740, 1.0, { abierta: ab });
  if (ab > 0.45) {
    ctx.save(); ctx.globalAlpha = ease(clamp((ab - 0.45) / 0.3, 0, 1));
    M.andrea(ctx, { x: 268, y: 744, s: 1.25, mood: 'fear', t });
    ctx.restore();
  }
  ctx.restore();
  rot(ctx, 'NO HABÍA NADIE', 190);
  P.vignette(ctx, W, H, 0.52);
}

// ================================ 4. la cruz en el escalón, muy de cerca
function laCruzEnElEscalon(ctx, t, lt, d) {
  Q.patioNoche(ctx, W, H, 430, { suelo: '#45301f' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.16, 330, 620);
  // escalón grande en primer plano
  ctx.beginPath(); A.rr(ctx, 60, 700, 600, 90, 12); A.fs(ctx, '#9a9388', 6);
  ctx.beginPath(); A.rr(ctx, 86, 716, 548, 24, 8); A.fs(ctx, '#857e74', 0);
  M.cruzMadera(ctx, 330, 712, 2.5, { estado: 'vieja', rot: 0.3 });
  // tierra desparramada
  for (let i = 0; i < 16; i++) {
    const x = 230 + ((i * 47) % 250), y = 700 + ((i * 29) % 70);
    A.ell(ctx, x, y, 7 + (i % 3) * 3, 5, 'rgba(74,47,36,0.9)', 0);
  }
  ctx.restore();
  rot(ctx, 'TIERRA DE CEMENTERIO', 190, { bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.5);
}

// ======================================= 5. quién es Andrea y dónde queda
function quienEsAndrea(ctx, t, lt, d) {
  M.nocheCementerio(ctx, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 560);
  M.islaMoca(ctx, 360, 430, 1.45, { col: '#6a5a92', pin: 'MOCA' });
  ctx.restore();
  M.andrea(ctx, { x: 360, y: Y1 + 40, s: 2.0, mood: 'calm', t });
  P.labelChip(ctx, 'ANDREA · 10 AÑOS', 360, 196, { size: 38,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.labelChip(ctx, 'MOCA, EL CIBAO', 360, 262, { size: 32 });
  P.vignette(ctx, W, H, 0.42);
}

// =============================== 6. el entierro del abuelo, de día
function elEntierro(ctx, t, lt, d) {
  campoDia(ctx, { hor: 470 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 640);
  M.fosa(ctx, 330, Y1 + 10, 1.5);
  M.dolientes(ctx, [160, 236, 500, 576], Y1 - 10, 1.25, t);
  ctx.restore();
  rot(ctx, 'EL DÍA DEL ENTIERRO DEL ABUELO', 180, { size: 31 });
  P.vignette(ctx, W, H, 0.34);
}

// =============================== 7. la tumba de la mamá, sin su cruz
function sinSuCruz(ctx, t, lt, d) {
  campoDia(ctx, { hor: 470 });
  ctx.save(); pushIn(ctx, lt, d, 1.02, 1.14, 330, 700);
  M.tumba(ctx, 330, Y1 + 20, 2.1, { cruz: 'falta', nombre: null, flores: true });
  ctx.restore();
  rot(ctx, 'LA TUMBA DE SU MAMÁ', 180);
  P.labelChip(ctx, 'ALGUIEN SE LLEVÓ LA CRUZ', 360, 252, { size: 30,
    bg: 'rgba(212,73,63,0.95)' });
  P.vignette(ctx, W, H, 0.38);
}

// =============================== 8. la tumba vieja de al lado, sin nombre
function laTumbaDeAlLado(ctx, t, lt, d) {
  campoDia(ctx, { hor: 470 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 420, 680);
  M.tumba(ctx, 180, Y1 + 10, 1.4, { cruz: 'falta' });
  M.tumba(ctx, 470, Y1 + 10, 1.7, { cruz: 'vieja', sucia: true, glowCruz: true });
  ctx.restore();
  rot(ctx, 'VIEJA Y SIN NOMBRE', 180);
  P.labelChip(ctx, 'NADIE LA LIMPIA NUNCA', 360, 252, { size: 30 });
  P.vignette(ctx, W, H, 0.4);
}

// =============================== 9. Andrea arranca y clava (plano bajo)
function arrancaYClava(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 430, verja: false });
  P.fog(ctx, W, H, t, 0.12);
  ctx.save(); pushIn(ctx, lt, d, 1.1, 1.0, 360, 760);
  M.tumba(ctx, 250, Y1 + 40, 1.8, { cruz: 'vieja', glowCruz: true });
  M.andrea(ctx, { x: 500, y: Y1 + 30, s: 2.1, mood: 'fear', t, flip: true });
  ctx.restore();
  rot(ctx, 'ANOCHE SE LA CAMBIÓ', 180);
  P.vignette(ctx, W, H, 0.48);
}

// =============================== 10. el rosario y los golpes en la puerta
function tocaronAtras(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 640, { pared: '#42325e', top: '#281d41' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 300, 640);
  N.rezadores(ctx, [150, 236, 322], Y1 - 60, 1.05, t, {});
  N.puerta(ctx, 560, Y1 - 60, 1.0, { abierta: 0 });
  N.golpes(ctx, 470, Y1 - 300, 1.2, t, 1);
  ctx.restore();
  rot(ctx, 'A MITAD DEL ROSARIO', 180);
  P.vignette(ctx, W, H, 0.44);
}

// =============================== 11. ganó la A
function ganoLaA(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 640, { pared: '#3c2d58', top: '#241a3a' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 620);
  N.puerta(ctx, 360, Y1 + 30, 1.05, { abierta: ease(clamp((lt - 0.6) / 1.0, 0, 1)) });
  ctx.restore();
  ctx.fillStyle = 'rgba(16,9,32,0.5)'; ctx.fillRect(0, 0, W, H);
  P.labelChip(ctx, 'USTEDES VOTARON', 360, 180, { size: 32 });
  const k = ease(clamp((lt - 0.3) / 0.5, 0, 1));
  ctx.save(); ctx.globalAlpha = k;
  P.bigNumber(ctx, 'A', 360, 350, 200, '#6ee7a0');
  ctx.restore();
  P.labelChip(ctx, 'ANDREA ABRIÓ ESA PUERTA', 360, 480, { size: 34,
    bg: 'rgba(36,70,46,0.96)' });
  P.vignette(ctx, W, H, 0.46);
}

// =============================== 12. recoge la cruz: fría y mojada
function friaYMojada(ctx, t, lt, d) {
  Q.patioNoche(ctx, W, H, 480, { suelo: '#45301f' });
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.16, 360, 700);
  M.cruzMadera(ctx, 470, 790, 1.9, { estado: 'vieja', rot: 0.22, glow: true });
  M.andrea(ctx, { x: 270, y: 800, s: 2.0, mood: 'fear', t });
  // gotas de agua escurriendo de la cruz
  for (let i = 0; i < 5; i++) {
    const gx = 452 + i * 16, gy = 700 + ((t * 70 + i * 37) % 90);
    A.ell(ctx, gx, gy, 4, 8, 'rgba(142,200,230,0.85)', 0);
  }
  ctx.restore();
  rot(ctx, 'FRÍA Y MOJADA', 180, { bg: 'rgba(63,127,196,0.95)' });
  P.vignette(ctx, W, H, 0.5);
}

// =============================== 13. la esconde detrás del tanque
function detrasDelTanque(ctx, t, lt, d) {
  Q.patioNoche(ctx, W, H, 540);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 420, 720);
  Q.paredTrasera(ctx, 150, 720, 0.7, { abierta: 0.25, ventana: false });
  Q.tanqueAgua(ctx, 470, 800, 1.15);
  M.cruzMadera(ctx, 568, 790, 1.3, { estado: 'vieja', rot: 0.24 });
  M.andrea(ctx, { x: 330, y: 800, s: 1.7, mood: 'fear', t, flip: true });
  ctx.restore();
  rot(ctx, 'LA ESCONDIÓ EN EL PATIO', 180);
  P.vignette(ctx, W, H, 0.5);
}

// =============================== 14. la regla: no se devuelve a escondidas
function laRegla(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 440 });
  P.fog(ctx, W, H, t, 0.12);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 620);
  M.tumba(ctx, 360, Y1 + 20, 1.7, { cruz: 'falta', sucia: true });
  ctx.restore();
  ctx.fillStyle = 'rgba(16,9,32,0.52)'; ctx.fillRect(0, 0, W, H);
  M.fichaDato(ctx, 360, 420, 612, [
    'CUENTAN LOS VIEJOS DE MOCA',
    'Una cruz robada no se devuelve',
    'a escondidas.',
  ], { size: 31 });
  P.vignette(ctx, W, H, 0.46);
}

// =============================== 15. hay que ponerla con la mano
function conLaMano(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 430, verja: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 300, 700);
  M.tumba(ctx, 250, Y1 + 30, 1.7, { cruz: 'falta', sucia: true });
  M.cruzMadera(ctx, 250, 740, 1.5, { estado: 'vieja', rot: -0.08, glow: true });
  M.andrea(ctx, { x: 540, y: Y1 + 20, s: 1.7, mood: 'calm', t, flip: true });
  ctx.restore();
  rot(ctx, 'Y TIENE QUE HACERLO EL QUE SE LA LLEVÓ', 180, { size: 27 });
  P.labelChip(ctx, 'EN LA MANO', 360, 252, { size: 34,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.48);
}

// =============================== 16. ¿y al que no la devuelve?
function yAlQueNo(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 450 });
  ctx.fillStyle = 'rgba(16,9,32,0.62)'; ctx.fillRect(0, 0, W, H);
  const k = ease(clamp(lt / 0.5, 0, 1));
  ctx.save(); ctx.globalAlpha = k;
  P.bigNumber(ctx, '?', 360, 440, 260, '#d4493f');
  ctx.restore();
  P.labelChip(ctx, '¿Y AL QUE NO LA DEVUELVE?', 360, 200, { size: 34 });
  P.labelChip(ctx, 'EN MOCA SABEN CONTAR ESA PARTE', 360, 680, { size: 29 });
  P.vignette(ctx, W, H, 0.5);
}

// =============================== 17. la muchacha de los ataques
function laMuchacha(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 650, { pared: '#4a3560', top: '#2a1d42' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 360, 640);
  Q.muchacha(ctx, { x: 360, y: Y1 + 20, s: 2.0, t, temblor: true });
  ctx.restore();
  rot(ctx, 'UNA MUCHACHA CON ATAQUES', 180);
  P.vignette(ctx, W, H, 0.46);
}

// =============================== 18. epilepsia → el muerto de la cruz
function noEraEpilepsia(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 650, { pared: '#3e2c58', top: '#241941' });
  ctx.fillStyle = 'rgba(16,9,32,0.45)'; ctx.fillRect(0, 0, W, H);
  const k1 = ease(clamp(lt / 0.5, 0, 1));
  const k2 = ease(clamp((lt - 1.9) / 0.5, 0, 1));
  ctx.save(); ctx.globalAlpha = k1;
  P.labelChip(ctx, 'EN SU CASA: EPILEPSIA', 360, 360, { size: 36,
    bg: 'rgba(63,127,196,0.95)' });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = k2;
  P.labelChip(ctx, 'EN EL PUEBLO: EL MUERTO DE LA CRUZ', 360, 480, { size: 30,
    bg: 'rgba(212,73,63,0.96)' });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = k2;
  M.cruzMadera(ctx, 360, Y1 + 20, 2.1, { estado: 'vieja', glow: true });
  ctx.restore();
  P.vignette(ctx, W, H, 0.46);
}

// =============================== 19. buscaron un curandero
function elCurandero(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 660, { pared: '#45345e', top: '#281d40' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 650);
  Q.curandero(ctx, { x: 360, y: Y1 + 20, s: 2.0, t, vela: true });
  ctx.restore();
  rot(ctx, 'BUSCARON UN CURANDERO', 180);
  P.vignette(ctx, W, H, 0.46);
}

// =============================== 20. DATO REAL: la película de 2005
function laPelicula(ctx, t, lt, d) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#150d2a'); g.addColorStop(1, '#2c1b44');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 540);
  Q.carteleraCine(ctx, 360, 540, 1.05, { titulo: 'ANDREA', pie: 'PELÍCULA · 2005' });
  ctx.restore();
  P.labelChip(ctx, 'SE HIZO UNA PELÍCULA CON ELLA', 360, 196, { size: 31,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.vignette(ctx, W, H, 0.4);
}

// =============================== 21. DATO REAL: rodada en Moca
function rodadaEnMoca(ctx, t, lt, d) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#150d2a'); g.addColorStop(1, '#30203f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.04, 360, 420);
  M.islaMoca(ctx, 360, 400, 1.4, { col: '#6a5a92', pin: 'MOCA' });
  ctx.restore();
  M.fichaDato(ctx, 360, 660, 624, [
    'DATO DOCUMENTADO',
    'Rodada en el propio Moca.',
    'La anunciaron como la primera',
    'película dominicana de misterio',
    'y suspenso del país.',
  ], { size: 29 });
  P.vignette(ctx, W, H, 0.4);
}

// =============================== 22. de madrugada: el tanque, vacío
function elTanqueVacio(ctx, t, lt, d) {
  Q.patioNoche(ctx, W, H, 520, { top: '#0e0820', bot: '#241a3f' });
  P.fog(ctx, W, H, t, 0.12);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.12, 400, 740);
  Q.tanqueAgua(ctx, 400, 820, 1.3);
  // marca en la tierra donde estaba
  A.ell(ctx, 520, 812, 40, 13, 'rgba(20,12,34,0.75)', 4);
  ctx.restore();
  rot(ctx, 'DE MADRUGADA: NO ESTABA', 180, { bg: 'rgba(212,73,63,0.95)' });
  P.vignette(ctx, W, H, 0.54);
}

// =============================== 23. estaba en el cuarto, en su cama
function enSuCama(ctx, t, lt, d) {
  Q.cuarto(ctx, W, H, 700, {});
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.16, 400, 760);
  Q.cama(ctx, 390, 880, 1.15);
  M.cruzMadera(ctx, 470, 806, 1.7, { estado: 'vieja', rot: 0.2, glow: true });
  ctx.restore();
  rot(ctx, 'ESTABA DENTRO DEL CUARTO', 180, { bg: 'rgba(212,73,63,0.96)' });
  P.vignette(ctx, W, H, 0.54);
}

// --------------------------------------------------- tarjetas A/B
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
  ctx.font = '700 28px Poppins';
  ctx.fillText(texto, x - w / 2 + 94, y + 1);
  ctx.textAlign = 'center';
}

function botonesAB(ctx, kA, kB) {
  if (kA > 0.01) {
    ctx.save(); ctx.globalAlpha = kA;
    ctx.translate(0, (1 - kA) * 30);
    tarjeta(ctx, 360, 1090, 660, 'A', 'Andrea vuelve sola al cementerio', '#d4493f');
    ctx.restore();
  }
  if (kB > 0.01) {
    ctx.save(); ctx.globalAlpha = kB;
    ctx.translate(0, (1 - kB) * 30);
    tarjeta(ctx, 360, 1205, 660, 'B', 'Andrea busca al curandero', '#3f7fc4');
    ctx.restore();
  }
}

// =============================== 24. la pregunta, antes de las opciones
function quePasaAhora(ctx, t, lt, d) {
  Q.cuarto(ctx, W, H, 700, {});
  ctx.save(); ctx.globalAlpha = 0.7;
  Q.cama(ctx, 390, 880, 1.15);
  M.cruzMadera(ctx, 470, 806, 1.7, { estado: 'vieja', rot: 0.2, glow: true });
  ctx.restore();
  ctx.fillStyle = 'rgba(16,9,32,0.55)'; ctx.fillRect(0, 0, W, H);
  const k = ease(clamp(lt / 0.35, 0, 1));
  ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 22);
  P.labelChip(ctx, '¿QUÉ HACE ANDREA?', 360, 430, { size: 48,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  ctx.restore();
  P.vignette(ctx, W, H, 0.52);
}

// =============================== 25. opción A
function opcionA(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 450 });
  P.fog(ctx, W, H, t, 0.12);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 620);
  M.tumba(ctx, 250, Y1 - 40, 1.4, { cruz: 'falta', sucia: true });
  M.andrea(ctx, { x: 500, y: Y1 - 50, s: 1.5, mood: 'fear', t, flip: true });
  ctx.restore();
  ctx.fillStyle = 'rgba(18,10,36,0.5)'; ctx.fillRect(0, 0, W, H);
  P.labelChip(ctx, '¿QUÉ HACE ANDREA?', 360, 240, { size: 42,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  botonesAB(ctx, ease(clamp((lt - 0.8) / 0.4, 0, 1)), 0);
  P.vignette(ctx, W, H, 0.5);
}

// =============================== 25. opción B
function opcionB(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 660, { pared: '#44335c', top: '#271c3e' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 600);
  Q.curandero(ctx, { x: 300, y: Y1 - 60, s: 1.4, t, vela: true });
  M.andrea(ctx, { x: 540, y: Y1 - 60, s: 1.4, mood: 'calm', t, flip: true });
  ctx.restore();
  ctx.fillStyle = 'rgba(18,10,36,0.5)'; ctx.fillRect(0, 0, W, H);
  P.labelChip(ctx, '¿QUÉ HACE ANDREA?', 360, 240, { size: 42,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  botonesAB(ctx, 1, ease(clamp((lt - 0.5) / 0.4, 0, 1)));
  P.vignette(ctx, W, H, 0.5);
}

// --------------------------------------------------- filas de llamada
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
  ctx.font = '700 33px Poppins'; ctx.fillStyle = '#ffffff';
  ctx.fillText(titulo, x - w / 2 + 104, y - 16);
  ctx.font = '700 25px Poppins'; ctx.fillStyle = 'rgba(214,202,240,0.95)';
  ctx.fillText(sub, x - w / 2 + 104, y + 20);
  ctx.textAlign = 'center';
  ctx.restore();
}

// =============================== 26. llamadas finales + rótulo de serie
function llamadas(ctx, t, lt, d) {
  Q.cuarto(ctx, W, H, 700, {});
  ctx.save(); ctx.globalAlpha = 0.5;
  Q.cama(ctx, 390, 880, 1.15);
  M.cruzMadera(ctx, 470, 806, 1.7, { estado: 'vieja', rot: 0.2 });
  ctx.restore();
  ctx.fillStyle = 'rgba(14,8,28,0.76)'; ctx.fillRect(0, 0, W, H);

  // rótulo fijo de la serie, arriba del todo
  P.labelChip(ctx, 'ANDREA, LA DE MOCA · PARTE 3 DE 5', 360, 170, { size: 30,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });

  filaLlamada(ctx, 360, 320, 620, 'bocadillo', 'COMENTA A o B',
    'tu voto decide lo que pasa mañana', ease(clamp((lt - 0.4) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 450, 620, 'flecha', 'MÁNDASELO',
    'al que duerme con la puerta trabada', ease(clamp((lt - 3.4) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 580, 620, 'mas', 'SÍGUEME',
    'mañana, la parte 4', ease(clamp((lt - 6.3) / 0.5, 0, 1)));
  botonesAB(ctx, 1, 1);
  P.vignette(ctx, W, H, 0.42);
}

// ------------------------------------------------------------- montaje
const SHOTS = [
  { a: 0.00,  b: 2.72,  f: ganchoCruzClavada, chip: null },
  { a: 2.72,  b: 5.76,  f: ahoraEnLaPuerta,   chip: null },
  { a: 5.76,  b: 9.20,  f: abreYNoHayNadie,   chip: null },
  { a: 9.20,  b: 13.44, f: laCruzEnElEscalon, chip: null },
  { a: 13.44, b: 17.28, f: quienEsAndrea,     chip: 'LEYENDA' },
  { a: 17.28, b: 19.80, f: elEntierro,        chip: null },
  { a: 19.80, b: 22.04, f: sinSuCruz,         chip: null },
  { a: 22.04, b: 26.02, f: laTumbaDeAlLado,   chip: null },
  { a: 26.02, b: 30.48, f: arrancaYClava,     chip: null },
  { a: 30.48, b: 34.16, f: tocaronAtras,      chip: null },
  { a: 34.16, b: 37.84, f: ganoLaA,           chip: null },
  { a: 37.84, b: 40.50, f: friaYMojada,       chip: null },
  { a: 40.50, b: 43.04, f: detrasDelTanque,   chip: null },
  { a: 43.04, b: 47.64, f: laRegla,           chip: 'LEYENDA' },
  { a: 47.64, b: 52.08, f: conLaMano,         chip: 'LEYENDA' },
  { a: 52.08, b: 55.20, f: yAlQueNo,          chip: null },
  { a: 55.20, b: 58.10, f: laMuchacha,        chip: 'LEYENDA' },
  { a: 58.10, b: 62.72, f: noEraEpilepsia,    chip: 'LEYENDA' },
  { a: 62.72, b: 64.64, f: elCurandero,       chip: 'LEYENDA' },
  { a: 64.64, b: 69.60, f: laPelicula,        chip: 'DATO REAL' },
  { a: 69.60, b: 74.24, f: rodadaEnMoca,      chip: 'DATO REAL' },
  { a: 74.24, b: 77.28, f: elTanqueVacio,     chip: null },
  { a: 77.28, b: 80.64, f: enSuCama,          chip: null },
  { a: 80.64, b: 82.20, f: quePasaAhora,      chip: null },
  { a: 82.20, b: 85.12, f: opcionA,           chip: null },
  { a: 85.12, b: 87.84, f: opcionB,           chip: null },
  { a: 87.84, b: 199.0, f: llamadas,          chip: null },
];

module.exports = { SHOTS, W, H, G };
