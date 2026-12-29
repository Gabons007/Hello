'use strict';
// Andrea, la de Moca — PARTE 5 (final): el número en el libro, quién trajo la
// cruz de vuelta y las flores en la tumba sin nombre.
// Planos propios; ninguno repetido de las partes 1, 2, 3 ni 4.
const A = require('./art.js');
const P = require('./props.js');
const M = require('./props_moca.js');
const Q = require('./props_moca_p3.js');
const R = require('./props_moca_p4.js');
const S = require('./props_moca_p5.js');
const { C } = A;

const W = 720, H = 1280, G = 793;
const Y1 = 824, Y2 = 648;
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function pushIn(ctx, lt, dur, from, to, cx, cy) {
  const k = from + (to - from) * ease(lt / Math.max(dur, 0.01));
  ctx.translate(cx == null ? W / 2 : cx, cy == null ? H * 0.42 : cy);
  ctx.scale(k, k);
  ctx.translate(-(cx == null ? W / 2 : cx), -(cy == null ? H * 0.42 : cy));
}

function cementerioNoche(ctx, opt = {}) {
  M.nocheCementerio(ctx, W, H);
  const HOR = opt.hor == null ? 452 : opt.hor;
  P.mountain(ctx, 150, HOR, 470, 150, '#2b1e4e');
  P.mountain(ctx, 590, HOR, 420, 120, '#241a44');
  if (opt.verja !== false) M.verjaCementerio(ctx, W, HOR, { h: 108, col: '#3c3159' });
  M.tierra(ctx, W, H, HOR, opt.suelo || {});
  if (opt.arbol !== false) M.arbolSeco(ctx, 92, HOR + 72, 1.1, { col: '#2a1e38' });
}

function recuerdo(ctx) {              // velo frío para los planos de repaso
  ctx.fillStyle = 'rgba(40,26,74,0.42)'; ctx.fillRect(0, 0, W, H);
}
function rot(ctx, texto, y, opt = {}) {
  P.labelChip(ctx, texto, 360, y == null ? 196 : y, Object.assign({ size: 36 }, opt));
}
function rotAmarillo(ctx, texto, y, size) {
  P.labelChip(ctx, texto, 360, y == null ? 196 : y, {
    size: size || 36, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });
}

// ============================================== 1. GANCHO (0.00 – 2.00)
// La lápida vieja, sin una sola letra: el gancho se entiende sin sonido.
function ganchoSinNombre(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 476, arbol: false });
  P.fog(ctx, W, H, t, 0.15);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.14, 360, 790);
  S.tumbaConFlores(ctx, 360, Y1 + 40, 2.5, { flores: false, col: '#8d8678' });
  ctx.restore();
  rotAmarillo(ctx, 'NI UNA LETRA', 180, 36);
  P.vignette(ctx, W, H, 0.5);
}

// ================================== 2. tiene un número (2.00 – 4.04)
function tieneUnNumero(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 470, arbol: false, verja: false });
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.0, 360, 700);
  R.nichoNumerado(ctx, 360, 690, 2.1, '0417', { glow: lt > 0.35 });
  ctx.restore();
  rot(ctx, 'UN NÚMERO EN VEZ DE NOMBRE', 182, { size: 30 });
  P.vignette(ctx, W, H, 0.44);
}

// ============================ 3. nadie lo reclamó nunca (4.04 – 8.30)
function nadieLoReclamo(ctx, t, lt, d) {
  R.caminoNoche(ctx, W, H, 452, { luna: true });
  R.campoEstacas(ctx, W, 980, { filas: 5, n: 8, sep: 92, jitter: true });
  P.fog(ctx, W, H, t, 0.12);
  rotAmarillo(ctx, 'NADIE LO VINO A RECLAMAR', 180, 32);
  P.vignette(ctx, W, H, 0.46);
}

// ==================================== 4. dónde es Moca (8.30 – 11.30)
function dondeEsMoca(ctx, t, lt, d) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b1136'); g.addColorStop(1, '#2d1f4c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); pushIn(ctx, lt, d, 0.96, 1.05, 360, 620);
  M.islaMoca(ctx, 360, 620, 1.28, { pin: 'MOCA' });
  ctx.restore();
  rot(ctx, 'MOCA · EL CIBAO', 184, { size: 36 });
  M.fichaDato(ctx, 360, 1130, 580, ['DÓNDE PASA', 'Moca, provincia Espaillat,', 'en el centro del país'], { size: 27 });
  P.vignette(ctx, W, H, 0.36);
}

// =============================== 5. quién es Andrea (11.30 – 13.60)
function quienEsAndrea(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 470, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 800);
  M.andrea(ctx, { x: 360, y: Y1 + 40, s: 2.4, t, mood: 'calm' });
  ctx.restore();
  rotAmarillo(ctx, 'ANDREA · 10 AÑOS', 178, 36);
  P.vignette(ctx, W, H, 0.4);
}

// ====================== 6. el entierro y la tumba sin cruz (13.60 – 18.30)
function elEntierroYLaFalta(ctx, t, lt, d) {
  M.diaNublado(ctx, W, H);
  const HOR = 486;
  P.mountain(ctx, 200, HOR, 500, 140, '#8275a8');
  M.verjaCementerio(ctx, W, HOR, { h: 96, col: '#6a5c8c' });
  M.tierra(ctx, W, H, HOR, { col: '#7a5a46', grass: '#5c6d4a' });
  M.fosa(ctx, 212, Y1 + 40, 1.35);
  M.dolientes(ctx, [96, 316], Y1 + 16, 1.15, t);
  M.tumba(ctx, 540, Y1 + 30, 1.7, { cruz: 'falta' });
  recuerdo(ctx);
  rot(ctx, 'EL DÍA DEL ENTIERRO DE SU ABUELO', 184, { size: 29 });
  rotAmarillo(ctx, 'LA TUMBA DE SU MAMÁ, SIN CRUZ', 258, 27);
  P.vignette(ctx, W, H, 0.42);
}

// ================= 7. le quita la cruz a la tumba de al lado (18.30 – 21.40)
function leQuitaLaDeAlLado(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 464 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 300, 760);
  M.tumba(ctx, 206, Y1 + 20, 1.45, { cruz: 'falta' });
  S.tumbaConFlores(ctx, 540, Y1 + 24, 1.5, { flores: false });
  M.andrea(ctx, { x: 392, y: Y1 + 18, s: 1.5, t, mood: 'fear', pose: 'alcanza' });
  ctx.restore();
  recuerdo(ctx);
  rot(ctx, 'SE LA QUITÓ A LA TUMBA SIN NOMBRE', 182, { size: 28 });
  P.vignette(ctx, W, H, 0.46);
}

// ================== 8. la cruz volvía sola a la casa (21.40 – 25.10)
function volviaSolaALaCasa(ctx, t, lt, d) {
  Q.cuarto(ctx, W, H, 540, {});
  Q.cama(ctx, 470, Y1 + 60, 1.4, {});
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.09, 196, 740);
  M.cruzMadera(ctx, 168, Y1 + 10, 1.5, { estado: 'vieja' });
  ctx.restore();
  recuerdo(ctx);
  rotAmarillo(ctx, 'LA CRUZ VOLVÍA SOLA', 180, 34);
  P.vignette(ctx, W, H, 0.48);
}

// ===================== 9. anoche la devolvió con su mano (25.10 – 27.70)
function laDevolvioConSuMano(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 470, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 780);
  S.tumbaConFlores(ctx, 448, Y1 + 30, 1.6, { flores: false });
  M.cruzMadera(ctx, 448, Y1 - 44, 1.5, { estado: 'vieja' });
  M.andrea(ctx, { x: 236, y: Y1 + 24, s: 1.55, t, mood: 'calm', pose: 'alcanza' });
  ctx.restore();
  recuerdo(ctx);
  rot(ctx, 'ANOCHE LA DEVOLVIÓ ELLA MISMA', 182, { size: 29 });
  P.vignette(ctx, W, H, 0.44);
}

// ============ 10. la cruz de su mamá, otra vez en su sitio (27.70 – 30.70)
function otraVezEnSuSitio(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 472, arbol: false, verja: false });
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.16, 360, 790);
  M.tumba(ctx, 360, Y1 + 40, 2.3, { cruz: 'buena', glowCruz: true });
  ctx.restore();
  recuerdo(ctx);
  rotAmarillo(ctx, 'Y LA DE SU MAMÁ, OTRA VEZ PUESTA', 180, 29);
  P.vignette(ctx, W, H, 0.46);
}


// ====================== 4. el gancho de retención: quién está ahí abajo
function quedateHastaElFinal(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 468, arbol: false });
  P.fog(ctx, W, H, t, 0.18);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.12, 360, 820);
  S.tumbaConFlores(ctx, 360, Y1 + 46, 2.0, { flores: false });
  ctx.restore();
  // la tierra abierta debajo, en sombra
  ctx.save();
  ctx.globalAlpha = 0.55 + 0.18 * Math.sin(t * 2.2);
  A.ell(ctx, 360, Y1 + 96, 150, 34, 'rgba(8,4,16,0.95)', 0);
  ctx.restore();
  rotAmarillo(ctx, '¿QUIÉN ESTÁ AHÍ ABAJO?', 180, 34);
  P.vignette(ctx, W, H, 0.52);
}

// =============== 5. y quién mueve la cruz: el segundo hilo abierto
function laCruzQueSeMueve(ctx, t, lt, d) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0e0820'); g.addColorStop(1, '#231640');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  P.fog(ctx, W, H, t, 0.2);
  // estela: la misma cruz, repetida y cada vez más tenue
  for (let i = 3; i >= 0; i--) {
    ctx.save();
    ctx.globalAlpha = i === 0 ? 1 : 0.16 - i * 0.03;
    M.cruzMadera(ctx, 250 + i * 58, Y1 + 10 - i * 12, 2.3 - i * 0.1, { estado: 'vieja' });
    ctx.restore();
  }
  rotAmarillo(ctx, '¿Y QUIÉN MUEVE ESA CRUZ?', 180, 34);
  P.vignette(ctx, W, H, 0.5);
}

// ================= 10. pasó las hojas hacia atrás, años atrás
function pasaLasHojas(ctx, t, lt, d) {
  S.casetaInterior(ctx, W, H, { ventana: false, bx: 360, my: 1040 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 660);
  R.libroRegistro(ctx, 360, 660, 1.06, { vacio: 3, numero: '0417', resalta: false });
  // la hoja que pasa
  const k = ease(clamp((lt - 0.5) / 1.1, 0, 1));
  ctx.save();
  ctx.translate(360, 660); ctx.rotate(-0.5 * k);
  ctx.globalAlpha = 0.92 - 0.35 * k;
  ctx.beginPath(); A.rr(ctx, -4, -148, 222, 296, 8);
  A.fs(ctx, '#efe6d2', 5);
  ctx.restore();
  ctx.restore();
  rot(ctx, 'HACIA ATRÁS, AÑOS ATRÁS', 182, { size: 32 });
  P.vignette(ctx, W, H, 0.42);
}

// ============ 16. allí no hay cruces: estacas de madera con el número
function estacasConNumero(ctx, t, lt, d) {
  R.caminoNoche(ctx, W, H, 448, { luna: false });
  R.campoEstacas(ctx, W, 1020, { filas: 4, n: 8, sep: 88, jitter: true });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 360, 820);
  // una estaca en primer plano, con su número
  A.ell(ctx, 360, Y1 + 104, 104, 26, '#5a3d2c', 5);
  ctx.beginPath(); A.rr(ctx, 338, Y1 - 180, 46, 290, 7);
  A.fs(ctx, '#8a6240', 6);
  ctx.beginPath(); A.rr(ctx, 294, Y1 - 152, 134, 76, 8);
  A.fs(ctx, '#d9d2c2', 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 46px Poppins'; ctx.fillStyle = '#3a2c20';
  ctx.fillText('0984', 361, Y1 - 113);
  ctx.restore();
  rotAmarillo(ctx, 'NI UNA CRUZ: UNA ESTACA', 180, 32);
  P.vignette(ctx, W, H, 0.46);
}

// ================================ ganó la A
function ganoLaA(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 470, arbol: false });
  M.tumba(ctx, 360, Y1 + 30, 1.9, { cruz: 'buena' });
  ctx.fillStyle = 'rgba(14,8,28,0.70)'; ctx.fillRect(0, 0, W, H);
  P.labelChip(ctx, 'GANÓ LA A', 360, 340, {
    size: 54, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });
  M.fichaDato(ctx, 360, 540, 620, [
    'LO QUE VOTARON', 'Andrea busca en el libro', 'del cementerio quién', 'está enterrado ahí',
  ], { size: 29 });
  P.vignette(ctx, W, H, 0.4);
}

// ============== 12. Andrea llega a la caseta del sereno (34.20 – 37.80)
function llegaALaCaseta(ctx, t, lt, d) {
  R.caminoNoche(ctx, W, H, 460, { luna: true });
  M.casaCampo(ctx, 470, Y1 - 10, 1.25, {});
  M.andrea(ctx, { x: 214, y: 980, s: 1.5, t, pose: 'walk', mood: 'calm' });
  R.farol(ctx, 560, 820, 1.0, t, { halo: true });
  P.fog(ctx, W, H, t, 0.1);
  rot(ctx, 'LA CASETA DEL CEMENTERIO', 184, { size: 31 });
  P.vignette(ctx, W, H, 0.42);
}

// =================== 13. el sereno le abre el libro (37.80 – 41.60)
function elSerenoAbreElLibro(ctx, t, lt, d) {
  S.casetaInterior(ctx, W, H, { vx: 572, vy: 330, bx: 190, my: 900 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 760);
  R.sereno(ctx, { x: 530, y: 872, s: 1.42, t, flip: true, farol: false, mood: 'calm' });
  M.andrea(ctx, { x: 176, y: 886, s: 1.22, t, mood: 'calm' });
  R.libroRegistro(ctx, 356, 840, 0.5, { vacio: 3, numero: '0417' });
  ctx.restore();
  rotAmarillo(ctx, 'EL SERENO: CUIDA EL CEMENTERIO DE NOCHE', 180, 25);
  P.vignette(ctx, W, H, 0.4);
}

// ============================= 14. no hay nombre (41.60 – 43.30)
function noHayNombre(ctx, t, lt, d) {
  S.casetaInterior(ctx, W, H, { ventana: false, bx: 360, my: 1030 });
  ctx.save(); pushIn(ctx, lt, d, 1.02, 1.1, 360, 640);
  S.libroCerca(ctx, 360, 640, 1.02, { fila: 4, numero: '0417', vacioTxt: '—' });
  ctx.restore();
  rotAmarillo(ctx, 'NOMBRE: EN BLANCO', 180, 34);
  P.vignette(ctx, W, H, 0.4);
}

// ============================== 15. hay un número (43.30 – 44.70)
function hayUnNumero(ctx, t, lt, d) {
  S.casetaInterior(ctx, W, H, { ventana: false, bx: 360, my: 1030 });
  ctx.save(); pushIn(ctx, lt, d, 1.34, 1.5, 503, 700);
  S.libroCerca(ctx, 360, 620, 1.02, { fila: 4, numero: '0417', vacioTxt: '—' });
  ctx.restore();
  rotAmarillo(ctx, 'NÚMERO: 0417', 180, 36);
  P.vignette(ctx, W, H, 0.42);
}

// ============================= 16. y esto es real (44.70 – 46.40)
function yEstoEsReal(ctx, t, lt, d) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#15224a'); g.addColorStop(1, '#1d2b56');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); pushIn(ctx, lt, d, 0.92, 1.0, 360, 620);
  P.labelChip(ctx, 'Y ESTO ES REAL', 360, 620, {
    size: 56, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });
  ctx.restore();
  P.vignette(ctx, W, H, 0.34);
}

// ================ 17. al que nadie reclama lo entierra el Estado (46.40 – 51.10)
function loEntierraElEstado(ctx, t, lt, d) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#16244c'); g.addColorStop(1, '#22325e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  P.hispaniola(ctx, 360, 540, 1.02, { col: '#3f5aa8' });
  rot(ctx, 'REPÚBLICA DOMINICANA', 180, { size: 33 });
  M.fichaDato(ctx, 360, 846, 640, [
    'DATO DOCUMENTADO',
    'Al muerto que ningún familiar',
    'reclama, lo entierra el Estado',
  ], { size: 28, acento: '#7fd1ff' });
  P.vignette(ctx, W, H, 0.34);
}

// ================ 18. la Procuraduría guarda dónde quedó (51.10 – 56.10)
function laProcuraduria(ctx, t, lt, d) {
  S.casetaInterior(ctx, W, H, { ventana: false, bx: 360, my: 1040 });
  R.nichoNumerado(ctx, 230, 480, 1.0, '0417');
  R.nichoNumerado(ctx, 490, 480, 1.0, '0418');
  R.nichoNumerado(ctx, 230, 620, 1.0, '0419');
  R.nichoNumerado(ctx, 490, 620, 1.0, '0420');
  M.fichaDato(ctx, 360, 852, 650, [
    'DATO DOCUMENTADO',
    'La Procuraduría le pone un número',
    'y guarda dónde quedó cada cuerpo,',
    'por si un pariente llega a buscarlo',
  ], { size: 26, acento: '#7fd1ff' });
  P.vignette(ctx, W, H, 0.36);
}

// ================== 19. el recorte de Listín Diario (56.10 – 60.70)
function elRecorte(ctx, t, lt, d) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1a1238'); g.addColorStop(1, '#2a1d4a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); pushIn(ctx, lt, d, 0.95, 1.04, 360, 540);
  M.recortePrensa(ctx, 360, 540, 1.1, -0.035, 'LISTÍN DIARIO',
    'Más de mil tumbas\nsin nombre');
  ctx.restore();
  R.campoEstacas(ctx, W, 1246, { filas: 2, n: 7, sep: 74, s: 0.9, jitter: true });
  rot(ctx, 'ESTACAS EN VEZ DE CRUCES', 180, { size: 31 });
  P.vignette(ctx, W, H, 0.36);
}

// ============== 20. Andrea pregunta por la cruz de su mamá (60.70 – 64.90)
function andreaPregunta(ctx, t, lt, d) {
  S.casetaInterior(ctx, W, H, { vx: 566, vy: 320, bx: 186, my: 906 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 330, 780);
  R.sereno(ctx, { x: 506, y: 886, s: 1.55, t, flip: true, farol: false, mood: 'calm' });
  M.andrea(ctx, { x: 216, y: 896, s: 1.35, t, mood: 'fear' });
  ctx.restore();
  rotAmarillo(ctx, '¿QUIÉN TRAJO DE VUELTA LA CRUZ?', 180, 29);
  P.vignette(ctx, W, H, 0.42);
}

// ========= 21. un hombre entró con una cruz recién pintada (64.90 – 69.50)
function unHombreConUnaCruz(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 462 });
  P.fog(ctx, W, H, t, 0.16);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 800);
  // silueta oscura, de espaldas, con la cruz blanca en la mano
  A.person(ctx, {
    x: 318, y: Y1 + 26, s: 1.5, t,
    shirt: '#1d1830', pants: '#15101f', skin: '#4a3b35',
    hair: '#120b1c', shoe: '#120b1c', pose: 'stand', mood: 'calm',
  });
  S.cruzBlanca(ctx, 452, Y1 + 18, 1.6, { pintado: 1, glow: true });
  ctx.restore();
  rot(ctx, 'ESA NOCHE ENTRÓ UN HOMBRE', 182, { size: 31 });
  P.vignette(ctx, W, H, 0.48);
}

// ================================ 22. era su papá (69.50 – 70.90)
function eraSuPapa(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 466, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.12, 1.02, 360, 790);
  M.papa(ctx, { x: 360, y: Y1 + 34, s: 1.95, t, mood: 'calm' });
  ctx.restore();
  rotAmarillo(ctx, 'ERA SU PAPÁ', 178, 44);
  P.vignette(ctx, W, H, 0.42);
}

// ========= 23. el papá pintando la cruz en el patio (70.90 – 75.10)
function pintandoLaCruz(ctx, t, lt, d) {
  Q.patioNoche(ctx, W, H, 470, {});
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 790);
  S.papaPintando(ctx, { x: 258, y: Y1 + 26, s: 1.6, t, pintado: clamp(0.35 + lt * 0.2, 0, 1) });
  S.cubetaPintura(ctx, 548, Y1 + 24, 1.25);
  ctx.restore();
  rot(ctx, 'SE LA LLEVÓ A PINTAR', 182, { size: 33 });
  M.fichaDato(ctx, 360, 1150, 630, [
    'DATO DOCUMENTADO',
    'Cada 2 de noviembre las familias',
    'lavan y pintan las tumbas de los suyos',
  ], { size: 25, acento: '#7fd1ff' });
  P.vignette(ctx, W, H, 0.38);
}

// ================= 24. nunca se la robó nadie (75.10 – 78.60)
function nuncaSeLaRobo(ctx, t, lt, d) {
  Q.patioNoche(ctx, W, H, 474, {});
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 800);
  M.papa(ctx, { x: 450, y: Y1 + 26, s: 1.7, t, mood: 'calm' });
  M.andrea(ctx, { x: 258, y: Y1 + 24, s: 1.45, t, mood: 'calm' });
  ctx.restore();
  rotAmarillo(ctx, 'NUNCA SE LO DIJO', 180, 36);
  P.vignette(ctx, W, H, 0.44);
}

// ============== 25. lo que nadie explica: la otra cruz (78.60 – 83.50)
function loQueNadieExplica(ctx, t, lt, d) {
  Q.cuarto(ctx, W, H, 536, {});
  Q.cama(ctx, 486, Y1 + 56, 1.42, {});
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.12, 190, 760);
  M.cruzMadera(ctx, 164, Y1 + 6, 1.6, { estado: 'vieja' });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.13);
  rotAmarillo(ctx, 'ESO NADIE LO EXPLICA', 180, 34);
  M.fichaDato(ctx, 360, 1150, 600, [
    'LO QUE CUENTA LA LEYENDA',
    'La otra cruz volvió sola',
    'hasta el cuarto de la niña',
  ], { size: 26 });
  P.vignette(ctx, W, H, 0.5);
}

// ============== 26. la regla: al muerto sin nombre, flores (83.50 – 88.10)
function flores(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 470, arbol: false });
  P.fog(ctx, W, H, t, 0.1);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 780);
  Q.manoConCruz(ctx, 300, 900, 1.15, { rot: -0.22, manga: '#6a5a7e' });
  M.ramo(ctx, 330, 886, 2.2);
  ctx.restore();
  rot(ctx, 'CUENTAN LOS VIEJOS DE MOCA', 182, { size: 31 });
  M.fichaDato(ctx, 360, 1150, 630, [
    'TRADICIÓN ORAL',
    'Al muerto que no tiene nombre',
    'hay que llevarle flores',
  ], { size: 26 });
  P.vignette(ctx, W, H, 0.42);
}

// ============== 27. Andrea le llevó las suyas (88.10 – 90.60)
function andreaLeLlevoLasSuyas(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 474, arbol: false, verja: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.09, 400, 790);
  S.tumbaConFlores(ctx, 466, Y1 + 30, 1.75, { flores: true });
  M.andrea(ctx, { x: 216, y: Y1 + 26, s: 1.5, t, mood: 'calm', pose: 'abajo' });
  ctx.restore();
  rotAmarillo(ctx, 'ANDREA LE LLEVÓ LAS SUYAS', 180, 31);
  P.vignette(ctx, W, H, 0.4);
}

// ================= 28. llamadas finales + rótulo de serie (90.60 – fin)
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
  ctx.font = '700 24px Poppins'; ctx.fillStyle = 'rgba(214,202,240,0.95)';
  ctx.fillText(sub, x - w / 2 + 104, y + 20);
  ctx.textAlign = 'center';
  ctx.restore();
}

function llamadas(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 472, arbol: false });
  ctx.save(); ctx.globalAlpha = 0.5;
  S.tumbaConFlores(ctx, 360, Y1 + 20, 1.7, { flores: true });
  ctx.restore();
  ctx.fillStyle = 'rgba(14,8,28,0.80)'; ctx.fillRect(0, 0, W, H);

  P.labelChip(ctx, 'ANDREA, LA DE MOCA · PARTE 5 · FINAL', 360, 160, {
    size: 26, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });

  filaLlamada(ctx, 360, 300, 620, 'bocadillo', 'COMENTA',
    'qué leyenda quieres después', ease(clamp((lt - 0.2) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 430, 620, 'flecha', 'MÁNDASELO',
    'al que te aguantó las cinco noches', ease(clamp((lt - 0.9) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 560, 620, 'mas', 'SÍGUEME',
    'para más leyendas', ease(clamp((lt - 1.6) / 0.5, 0, 1)));

  // la leyenda que empieza mañana, cuando la voz la nombra
  const kn = ease(clamp((t - 90.2) / 0.5, 0, 1));
  if (kn > 0.01) {
    ctx.save(); ctx.globalAlpha = kn;
    P.labelChip(ctx, 'MAÑANA: EL ESPÍRITU DE OVIEDO', 360, 700, {
      size: 30, bg: 'rgba(123,63,228,0.96)', border: 'rgba(205,180,255,0.9)',
    });
    ctx.restore();
  }
  P.vignette(ctx, W, H, 0.42);
}

const SHOTS = [
  { a: 0.00,  b: 2.00,  f: ganchoSinNombre,        chip: null },
  { a: 2.00,  b: 4.00,  f: tieneUnNumero,          chip: null },
  { a: 4.00,  b: 8.45,  f: nadieLoReclamo,         chip: null },
  { a: 8.45,  b: 12.85, f: quedateHastaElFinal,    chip: null },
  { a: 12.85, b: 15.55, f: laCruzQueSeMueve,       chip: null },
  { a: 15.55, b: 18.00, f: quienEsAndrea,          chip: 'LEYENDA' },
  { a: 18.00, b: 19.95, f: dondeEsMoca,            chip: 'LEYENDA' },
  { a: 19.95, b: 23.20, f: ganoLaA,                chip: null },
  { a: 23.20, b: 26.60, f: llegaALaCaseta,         chip: null },
  { a: 26.60, b: 30.60, f: elSerenoAbreElLibro,    chip: null },
  { a: 30.60, b: 35.00, f: pasaLasHojas,           chip: null },
  { a: 35.00, b: 36.20, f: noHayNombre,            chip: null },
  { a: 36.20, b: 37.50, f: hayUnNumero,            chip: null },
  { a: 37.50, b: 39.20, f: yEstoEsReal,            chip: 'DATO REAL' },
  { a: 39.20, b: 44.00, f: loEntierraElEstado,     chip: 'DATO REAL' },
  { a: 44.00, b: 49.00, f: laProcuraduria,         chip: 'DATO REAL' },
  { a: 49.00, b: 53.30, f: elRecorte,              chip: 'DATO REAL' },
  { a: 53.30, b: 58.50, f: estacasConNumero,       chip: 'DATO REAL' },
  { a: 58.50, b: 62.50, f: andreaPregunta,         chip: null },
  { a: 62.50, b: 67.20, f: unHombreConUnaCruz,     chip: null },
  { a: 67.20, b: 68.50, f: eraSuPapa,              chip: null },
  { a: 68.50, b: 72.70, f: pintandoLaCruz,         chip: 'DATO REAL' },
  { a: 72.70, b: 76.20, f: nuncaSeLaRobo,          chip: null },
  { a: 76.20, b: 81.10, f: loQueNadieExplica,      chip: 'LEYENDA' },
  { a: 81.10, b: 85.75, f: flores,                 chip: 'LEYENDA' },
  { a: 85.75, b: 88.10, f: andreaLeLlevoLasSuyas,  chip: null },
  { a: 88.10, b: 199.0, f: llamadas,               chip: null },
];

module.exports = { SHOTS, W, H };
