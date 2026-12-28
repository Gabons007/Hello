'use strict';
// Andrea, la de Moca — Parte 4: devuelve la cruz y descubre quién no tiene nombre.
// Planos propios de esta parte; ninguno repetido de las partes 1, 2 ni 3.
const A = require('./art.js');
const P = require('./props.js');
const M = require('./props_moca.js');
const N = require('./props_novenario.js');
const Q = require('./props_moca_p3.js');
const R = require('./props_moca_p4.js');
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

function panX(ctx, lt, dur, from, to) {
  ctx.translate(from + (to - from) * ease(lt / Math.max(dur, 0.01)), 0);
}

// ------------------------------------------------------------- fondos
function cementerioNoche(ctx, opt = {}) {
  M.nocheCementerio(ctx, W, H);
  const HOR = opt.hor == null ? 452 : opt.hor;
  P.mountain(ctx, 130, HOR, 470, 150, '#2b1e4e');
  P.mountain(ctx, 600, HOR, 420, 120, '#241a44');
  if (opt.verja !== false) M.verjaCementerio(ctx, W, HOR, { h: 108, col: '#3c3159' });
  M.tierra(ctx, W, H, HOR, opt.suelo || {});
  if (opt.arbol !== false) M.arbolSeco(ctx, 86, HOR + 72, 1.1, { col: '#2a1e38' });
}

function recuerdo(ctx) {           // velo frío para los planos de repaso
  ctx.fillStyle = 'rgba(40,26,74,0.42)'; ctx.fillRect(0, 0, W, H);
}

// rótulo de plano, siempre arriba para no tapar caras
function rot(ctx, texto, y, opt = {}) {
  P.labelChip(ctx, texto, 360, y == null ? 196 : y, Object.assign({ size: 36 }, opt));
}
function rotAmarillo(ctx, texto, y, size) {
  P.labelChip(ctx, texto, 360, y == null ? 196 : y, {
    size: size || 36, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });
}

// ============================================================ 1. GANCHO
// La tumba sin nombre: sin flores, sin pintar, la tierra intacta.
function ganchoTumbaSinVisitas(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 470 });
  P.fog(ctx, W, H, t, 0.14);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.13, 360, 760);
  M.tumba(ctx, 360, Y1 + 36, 2.3, { cruz: 'vieja', sucia: true });
  ctx.restore();
  rot(ctx, 'LA TUMBA QUE NADIE VISITA', 188);
  P.vignette(ctx, W, H, 0.52);
}

// ======================================= 2. el sereno, el que lo dice
function elSereno(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 440, arbol: false });
  P.fog(ctx, W, H, t, 0.1);
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.0, 360, 700);
  R.sereno(ctx, { x: 382, y: Y1 + 28, s: 1.9, t, mood: 'calm' });
  ctx.restore();
  rotAmarillo(ctx, 'EL SERENO', 170, 40);
  rot(ctx, 'el que cuida el cementerio de noche', 246, { size: 28 });
  P.vignette(ctx, W, H, 0.46);
}

// =============================== 3. las once de la noche, Andrea con la cruz
function lasOnceDeLaNoche(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 448 });
  P.fog(ctx, W, H, t, 0.12);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 720);
  R.sereno(ctx, { x: 560, y: Y1 + 10, s: 1.25, t, flip: true, halo: true });
  M.andrea(ctx, { x: 250, y: Y1 + 10, s: 1.45, t, mood: 'fear', pose: 'alcanza' });
  M.cruzMadera(ctx, 318, Y1 - 76, 0.78, { estado: 'vieja', rot: 1.25 });
  ctx.restore();
  rot(ctx, 'LAS ONCE DE LA NOCHE', 188);
  P.vignette(ctx, W, H, 0.5);
}

// ================================================= 4. quién es Andrea
function quienEsAndrea(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 460, verja: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 760);
  M.andrea(ctx, { x: 360, y: Y1 + 34, s: 2.35, t, mood: 'calm' });
  ctx.restore();
  rotAmarillo(ctx, 'ANDREA · 10 AÑOS', 182, 42);
  P.vignette(ctx, W, H, 0.44);
}

// ======================================================= 5. dónde es Moca
function dondeEsMoca(ctx, t, lt, d) {
  M.nocheCementerio(ctx, W, H);
  const k = ease(clamp(lt / 0.5, 0, 1));
  ctx.save(); ctx.globalAlpha = k;
  M.islaMoca(ctx, 360, 660, 1.5, { col: '#6a5a9c', pin: 'MOCA' });
  ctx.restore();
  rot(ctx, 'PROVINCIA ESPAILLAT', 182, { size: 32 });
  rotAmarillo(ctx, 'EL CIBAO', 262, 30);
  P.vignette(ctx, W, H, 0.42);
}

// ======================================= 6. el entierro del abuelo (repaso)
function elEntierroDelAbuelo(ctx, t, lt, d) {
  M.diaNublado(ctx, W, H);
  const HOR = 492;
  P.mountain(ctx, 170, HOR, 480, 150, '#8275a8');
  M.verjaCementerio(ctx, W, HOR, { h: 96, col: '#6a5c8c' });
  M.tierra(ctx, W, H, HOR, { col: '#7a5a46', grass: '#5c6d4a' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 800);
  M.fosa(ctx, 360, Y1 + 58, 2.1);
  M.dolientes(ctx, [120, 212, 512, 608], Y1 + 24, 1.6, t);
  ctx.restore();
  recuerdo(ctx);
  rot(ctx, 'EL DÍA QUE ENTERRARON A SU ABUELO', 186, { size: 30 });
  P.vignette(ctx, W, H, 0.4);
}

// ====================================== 7. la tumba de la mamá, sin cruz
function sinCruz(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 468, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.18, 360, 780);
  M.tumba(ctx, 360, Y1 + 46, 2.5, { cruz: 'falta' });
  M.ramo(ctx, 530, Y1 - 60, 1.5);
  ctx.restore();
  recuerdo(ctx);
  rotAmarillo(ctx, 'LA CRUZ DE SU MAMÁ NO ESTABA', 184, 32);
  P.vignette(ctx, W, H, 0.48);
}

// ==================================== 8. Andrea le quita la cruz a la de al lado
function leQuitaLaCruz(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 462 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 420, 740);
  M.tumba(ctx, 480, Y1 + 10, 1.5, { cruz: 'vieja', sucia: true });
  M.andrea(ctx, { x: 268, y: Y1 + 14, s: 1.6, t, mood: 'fear', pose: 'alcanza' });
  ctx.restore();
  recuerdo(ctx);
  rot(ctx, 'LA TUMBA VIEJA DE AL LADO', 186, { size: 32 });
  P.vignette(ctx, W, H, 0.46);
}

// ============================= 9. la cruz vuelve sola al escalón de la casa
function laCruzVuelveSola(ctx, t, lt, d) {
  Q.patioNoche(ctx, W, H, 560, {});
  Q.paredTrasera(ctx, 360, 836, 1.5, {});
  const bob = Math.sin(t * 2.2) * 3;
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 360, 800);
  M.cruzMadera(ctx, 362, 846 + bob, 1.25, { estado: 'vieja', rot: 0.22, glow: true });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.1);
  rotAmarillo(ctx, 'LA CRUZ VUELVE SOLA', 180, 38);
  rot(ctx, 'al escalón, y después al cuarto', 254, { size: 27 });
  P.vignette(ctx, W, H, 0.5);
}

// ================================================= 10. ganó la A
function ganoLaA(ctx, t, lt, d) {
  R.caminoNoche(ctx, W, H, 520, {});
  P.fog(ctx, W, H, t, 0.1);
  const k = ease(clamp(lt / 0.4, 0, 1));
  ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 26);
  P.labelChip(ctx, 'GANÓ LA A', 360, 300, { size: 54,
    bg: 'rgba(212,73,63,0.97)', fg: '#ffffff' });
  P.labelChip(ctx, 'Andrea vuelve sola al cementerio', 360, 400, { size: 31 });
  ctx.restore();
  P.vignette(ctx, W, H, 0.48);
}

// ========================== 11. Andrea sola por el camino, de noche
function caminoSola(ctx, t, lt, d) {
  R.caminoNoche(ctx, W, H, 500, {});
  P.fog(ctx, W, H, t, 0.14);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 360, 820);
  M.andrea(ctx, { x: 352, y: 912, s: 1.7, t, pose: 'walk', mood: 'fear' });
  M.cruzMadera(ctx, 418, 830, 0.72, { estado: 'vieja', rot: 1.3 });
  ctx.restore();
  P.vignette(ctx, W, H, 0.56);
}

// ============================================ 12. la regla de la leyenda
function laRegla(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 450, arbol: false });
  P.fog(ctx, W, H, t, 0.1);
  ctx.save(); ctx.globalAlpha = 0.5;
  M.tumba(ctx, 360, Y1 + 20, 1.7, { cruz: 'falta' });
  ctx.restore();
  ctx.fillStyle = 'rgba(16,9,32,0.5)'; ctx.fillRect(0, 0, W, H);
  const k = ease(clamp(lt / 0.4, 0, 1));
  ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 20);
  M.fichaDato(ctx, 360, 430, 620, [
    'CUENTAN LOS VIEJOS DE MOCA',
    'Una cruz robada solo la',
    'devuelve el que se la llevó.',
  ], { size: 31 });
  ctx.restore();
  P.vignette(ctx, W, H, 0.46);
}

// ======================================== 13. con su propia mano
function conSuPropiaMano(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 430, verja: false, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.12, 1.0, 360, 820);
  M.tumba(ctx, 360, Y1 + 86, 2.1, { cruz: 'falta', sucia: true });
  M.cruzMadera(ctx, 366, Y1 - 10, 1.9, { estado: 'vieja', rot: -0.1, glow: true });
  Q.manoConCruz(ctx, 212, 690, 1.9, { rot: -0.62, manga: '#5b3d6e' });
  ctx.restore();
  rotAmarillo(ctx, 'CON SU PROPIA MANO', 180, 40);
  P.vignette(ctx, W, H, 0.5);
}

// ========================== 14. Andrea clava la cruz en la tumba vieja
function laClavaEllaMisma(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 456 });
  P.fog(ctx, W, H, t, 0.1);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 420, 760);
  M.tumba(ctx, 470, Y1 + 18, 1.55, { cruz: 'vieja', sucia: true, glowCruz: true });
  M.andrea(ctx, { x: 236, y: Y1 + 22, s: 1.6, t, mood: 'calm', pose: 'alcanza' });
  ctx.restore();
  rot(ctx, 'ANDREA LA DEVUELVE', 186, { size: 34 });
  P.vignette(ctx, W, H, 0.46);
}

// ============================================ 15. la cruz se quedó quieta
function seQuedoQuieta(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 472, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.12, 1.04, 360, 780);
  M.tumba(ctx, 360, Y1 + 44, 2.2, { cruz: 'vieja', sucia: true });
  ctx.restore();
  rotAmarillo(ctx, 'Y SE QUEDÓ QUIETA', 182, 40);
  P.vignette(ctx, W, H, 0.5);
}

// ====================================== 16. Andrea le pregunta al sereno
function laPregunta(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 444 });
  P.fog(ctx, W, H, t, 0.1);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 740);
  R.sereno(ctx, { x: 530, y: Y1 + 16, s: 1.35, t, flip: true, halo: true, mood: 'calm' });
  M.andrea(ctx, { x: 220, y: Y1 + 16, s: 1.5, t, mood: 'calm', pose: 'abajo' });
  ctx.restore();
  rot(ctx, '«¿QUIÉN ESTÁ ENTERRADO AHÍ?»', 186, { size: 30 });
  P.vignette(ctx, W, H, 0.46);
}

// ================================================ 17. no se sabe: sin nombre
function sinNombre(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 476, verja: false, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.15, 360, 790);
  M.tumba(ctx, 360, Y1 + 50, 2.2, { cruz: 'vieja', sucia: true });
  // la placa de la losa, en blanco: no hay nombre que leer
  const px = 360, py = Y1 - 14;
  ctx.save();
  ctx.shadowColor = 'rgba(255,216,77,0.8)'; ctx.shadowBlur = 26;
  ctx.beginPath(); A.rr(ctx, px - 112, py - 30, 224, 60, 8);
  A.fs(ctx, '#ded8cc', 5);
  ctx.restore();
  ctx.strokeStyle = 'rgba(70,86,56,0.45)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px - 74, py + 6); ctx.lineTo(px + 40, py - 4); ctx.stroke();
  ctx.restore();
  rotAmarillo(ctx, 'SIN NOMBRE', 180, 42);
  rot(ctx, 'la placa está en blanco', 256, { size: 28 });
  P.vignette(ctx, W, H, 0.5);
}

// ==================================== 18. a esa persona nadie la vino a buscar
function nadieLaVinoABuscar(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 430, arbol: false });
  P.fog(ctx, W, H, t, 0.16);
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.0, 360, 740);
  M.tumba(ctx, 300, Y1 + 10, 1.5, { cruz: 'vieja', sucia: true });
  R.sereno(ctx, { x: 560, y: Y1 + 10, s: 1.3, t, flip: true, halo: true });
  ctx.restore();
  rot(ctx, 'NADIE LA VINO A BUSCAR', 186, { size: 34 });
  P.vignette(ctx, W, H, 0.52);
}

// ============================================ 19. y eso pasa de verdad
function pasaDeVerdad(ctx, t, lt, d) {
  M.nocheCementerio(ctx, W, H);
  M.tierra(ctx, W, H, 560, { col: '#3f2e28', grass: '#44533a' });
  // pared de nichos: los de nombre, y uno con número
  const k = ease(clamp(lt / 0.45, 0, 1));
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 660);
  const nombres = ['PÉREZ', 'LANTIGUA', 'CRUZ', 'NÚÑEZ', 'TAVERAS'];
  let ni = 0;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const x = 150 + c * 210, y = 560 + r * 140;
      if (r === 1 && c === 1) {
        R.nichoNumerado(ctx, x, y, 1.0, 'N.º 418', { glow: k > 0.5 });
      } else {
        const w = 190, h = 120;
        ctx.beginPath(); A.rr(ctx, x - w / 2, y - h / 2, w, h, 10);
        A.fs(ctx, '#8c8273', 5);
        ctx.beginPath(); A.rr(ctx, x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28, 6);
        A.fs(ctx, '#aaa194', 4);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 26px Poppins'; ctx.fillStyle = '#3a2c20';
        ctx.fillText(nombres[ni++ % nombres.length], x, y + 2);
      }
    }
  }
  ctx.restore();
  rotAmarillo(ctx, 'REPÚBLICA DOMINICANA', 178, 34);
  rot(ctx, 'esto pasa de verdad, hoy', 254, { size: 28 });
  P.vignette(ctx, W, H, 0.44);
}

// ======================= 20. al muerto que nadie reclama lo entierra el Estado
function loEntierraElEstado(ctx, t, lt, d) {
  M.nocheCementerio(ctx, W, H);
  ctx.save(); ctx.globalAlpha = 0.28;
  R.campoEstacas(ctx, W, 960, { filas: 3, n: 6, s: 1.0, sep: 92 });
  ctx.restore();
  const k = ease(clamp(lt / 0.4, 0, 1));
  ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 20);
  M.fichaDato(ctx, 360, 430, 640, [
    'DATO DOCUMENTADO',
    'Al muerto que ningún familiar',
    'reclama lo entierra el Estado.',
  ], { size: 30 });
  ctx.restore();
  P.vignette(ctx, W, H, 0.44);
}

// ============================================= 21. el recorte del Listín
function elRecorte(ctx, t, lt, d) {
  M.nocheCementerio(ctx, W, H);
  ctx.save(); pushIn(ctx, lt, d, 0.94, 1.02, 360, 560);
  M.recortePrensa(ctx, 360, 560, 0.98, -0.035, 'LISTÍN DIARIO',
    'Más de mil tumbas\nsin nombre en\nLos Casabes');
  ctx.restore();
  rotAmarillo(ctx, 'SALIÓ EN LA PRENSA', 178, 34);
  P.vignette(ctx, W, H, 0.42);
}

// ====================================== 22. estacas en vez de cruces
function estacasEnVezDeCruces(ctx, t, lt, d) {
  M.nocheCementerio(ctx, W, H);
  P.mountain(ctx, 200, 520, 520, 120, '#241a44');
  M.tierra(ctx, W, H, 520, { col: '#4a3328', grass: '#4a5a3c' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 820);
  R.campoEstacas(ctx, W, 960, { filas: 5, n: 7, s: 1.15, sep: 88, jitter: true });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.1);
  rotAmarillo(ctx, 'ESTACAS EN VEZ DE CRUCES', 178, 34);
  rot(ctx, 'LOS CASABES · SANTO DOMINGO NORTE', 254, { size: 25 });
  P.vignette(ctx, W, H, 0.46);
}

// ============================== 23. Andrea se voltea y ve la tumba de su mamá
function alVoltearse(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 452 });
  P.fog(ctx, W, H, t, 0.12);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 400, 760);
  M.tumba(ctx, 480, Y1 + 16, 1.6, { cruz: 'buena', glowCruz: true });
  M.andrea(ctx, { x: 214, y: Y1 + 20, s: 1.55, t, mood: 'fear', flip: true });
  ctx.restore();
  rotAmarillo(ctx, 'LA CRUZ DE SU MAMÁ, EN SU SITIO', 180, 32);
  P.vignette(ctx, W, H, 0.5);
}

// ================================================== 24. con tierra fresca
function tierraFresca(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 490, verja: false, arbol: false });
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.2, 360, 800);
  M.tumba(ctx, 360, Y1 + 56, 2.3, { cruz: 'buena' });
  // montoncito de tierra removida al pie de la cruz
  A.ell(ctx, 360, Y1 - 46, 72, 22, '#5d3b2a', 5);
  A.ell(ctx, 338, Y1 - 56, 26, 11, '#6d4733', 4);
  A.ell(ctx, 388, Y1 - 52, 22, 9, '#6d4733', 4);
  ctx.restore();
  rotAmarillo(ctx, 'CON TIERRA FRESCA', 180, 40);
  P.vignette(ctx, W, H, 0.5);
}

// =========================== 25. alguien se la llevó, alguien la trajo
function alguienLaTrajo(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 440, arbol: false });
  P.fog(ctx, W, H, t, 0.18);
  // dos siluetas sin cara, a contraluz, a los lados
  const k = ease(clamp(lt / 0.6, 0, 1));
  ctx.save(); ctx.globalAlpha = 0.9;
  for (const [x, fl, kk] of [[150, false, k], [570, true, ease(clamp((lt - 1.3) / 0.6, 0, 1))]]) {
    ctx.save(); ctx.globalAlpha = kk * 0.92;
    A.person(ctx, { x, y: Y1 + 10, s: 1.25, t,
      shirt: '#1d1430', pants: '#17102a', skin: '#2a1f40',
      hair: '#140c22', shoe: '#120b1e', mood: 'calm' });
    ctx.restore();
  }
  ctx.restore();
  M.cruzMadera(ctx, 360, Y1 + 6, 1.3, { estado: 'buena', glow: true });
  ctx.fillStyle = 'rgba(14,8,28,0.3)'; ctx.fillRect(0, 0, W, H);
  rot(ctx, 'ALGUIEN SE LA LLEVÓ', 178, { size: 32 });
  rotAmarillo(ctx, 'Y ALGUIEN LA TRAJO DE VUELTA', 256, 28);
  P.vignette(ctx, W, H, 0.54);
}

// ======================================= 26. la pregunta, antes de las opciones
function quePasaAhora(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 470, arbol: false });
  ctx.save(); ctx.globalAlpha = 0.55;
  M.tumba(ctx, 360, Y1 + 30, 1.9, { cruz: 'buena' });
  ctx.restore();
  ctx.fillStyle = 'rgba(16,9,32,0.58)'; ctx.fillRect(0, 0, W, H);
  const k = ease(clamp(lt / 0.35, 0, 1));
  ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 22);
  P.labelChip(ctx, '¿QUÉ HACE ANDREA?', 360, 430, { size: 48,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  ctx.restore();
  P.vignette(ctx, W, H, 0.52);
}

// -------------------------------------------------- tarjetas A / B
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
  let size = 27;
  ctx.font = `700 ${size}px Poppins`;
  while (ctx.measureText(texto).width > w - 118 && size > 18) {
    size -= 1; ctx.font = `700 ${size}px Poppins`;
  }
  ctx.fillText(texto, x - w / 2 + 94, y + 1);
  ctx.textAlign = 'center';
}

function botonesAB(ctx, kA, kB) {
  if (kA > 0.01) {
    ctx.save(); ctx.globalAlpha = kA;
    ctx.translate(0, (1 - kA) * 30);
    tarjeta(ctx, 360, 1090, 672, 'A', 'Andrea busca en el libro del cementerio', '#d4493f');
    ctx.restore();
  }
  if (kB > 0.01) {
    ctx.save(); ctx.globalAlpha = kB;
    ctx.translate(0, (1 - kB) * 30);
    tarjeta(ctx, 360, 1205, 672, 'B', 'Andrea busca quién trajo la cruz', '#3f7fc4');
    ctx.restore();
  }
}

// =============================================== 27. opción A
function opcionA(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 442, arbol: false });
  P.fog(ctx, W, H, t, 0.1);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 620);
  R.libroRegistro(ctx, 360, 600, 0.98, { vacio: 3, numero: 'N.º 418' });
  ctx.restore();
  ctx.fillStyle = 'rgba(18,10,36,0.5)'; ctx.fillRect(0, 0, W, H);
  P.labelChip(ctx, '¿QUÉ HACE ANDREA?', 360, 210, { size: 40,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.labelChip(ctx, 'EL LIBRO DEL CEMENTERIO', 360, 294, { size: 26 });
  botonesAB(ctx, ease(clamp((lt - 0.7) / 0.4, 0, 1)), 0);
  P.vignette(ctx, W, H, 0.46);
}

// =============================================== 28. opción B
function opcionB(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 452 });
  P.fog(ctx, W, H, t, 0.14);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 700);
  M.tumba(ctx, 360, Y1 - 10, 1.7, { cruz: 'buena', glowCruz: true });
  A.ell(ctx, 360, Y1 - 86, 56, 17, '#5d3b2a', 4.5);
  ctx.restore();
  ctx.fillStyle = 'rgba(18,10,36,0.5)'; ctx.fillRect(0, 0, W, H);
  P.labelChip(ctx, '¿QUÉ HACE ANDREA?', 360, 210, { size: 40,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
  P.labelChip(ctx, 'QUIÉN LA TRAJO DE VUELTA', 360, 294, { size: 26 });
  botonesAB(ctx, 1, ease(clamp((lt - 0.5) / 0.4, 0, 1)));
  P.vignette(ctx, W, H, 0.46);
}

// -------------------------------------------- filas de llamada a la acción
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

// =============================== 29. llamadas finales + rótulo de serie
function llamadas(ctx, t, lt, d) {
  cementerioNoche(ctx, { hor: 470, arbol: false });
  ctx.save(); ctx.globalAlpha = 0.5;
  M.tumba(ctx, 360, Y1 + 20, 1.7, { cruz: 'buena' });
  ctx.restore();
  ctx.fillStyle = 'rgba(14,8,28,0.78)'; ctx.fillRect(0, 0, W, H);

  P.labelChip(ctx, 'ANDREA, LA DE MOCA · PARTE 4', 360, 170, { size: 30,
    bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });

  filaLlamada(ctx, 360, 320, 620, 'bocadillo', 'COMENTA A o B',
    'tu voto decide lo que pasa mañana', ease(clamp((lt - 0.3) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 450, 620, 'flecha', 'MÁNDASELO',
    'al que le huye a los cementerios', ease(clamp((lt - 2.2) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 580, 620, 'mas', 'SÍGUEME',
    'para más leyendas', ease(clamp((lt - 4.6) / 0.5, 0, 1)));
  botonesAB(ctx, 1, 1);
  P.vignette(ctx, W, H, 0.42);
}

// ------------------------------------------------------------- montaje
const SHOTS = [
  { a: 0.00,  b: 3.90,  f: ganchoTumbaSinVisitas, chip: null },
  { a: 3.90,  b: 7.60,  f: elSereno,              chip: null },
  { a: 7.60,  b: 11.60, f: lasOnceDeLaNoche,      chip: null },
  { a: 11.60, b: 13.70, f: quienEsAndrea,         chip: 'LEYENDA' },
  { a: 13.70, b: 15.95, f: dondeEsMoca,           chip: 'LEYENDA' },
  { a: 15.95, b: 19.60, f: elEntierroDelAbuelo,   chip: null },
  { a: 19.60, b: 21.70, f: sinCruz,               chip: null },
  { a: 21.70, b: 24.00, f: leQuitaLaCruz,         chip: null },
  { a: 24.00, b: 28.20, f: laCruzVuelveSola,      chip: null },
  { a: 28.20, b: 30.60, f: ganoLaA,               chip: null },
  { a: 30.60, b: 33.70, f: caminoSola,            chip: null },
  { a: 33.70, b: 37.20, f: laRegla,               chip: 'LEYENDA' },
  { a: 37.20, b: 40.50, f: conSuPropiaMano,       chip: 'LEYENDA' },
  { a: 40.50, b: 43.30, f: laClavaEllaMisma,      chip: null },
  { a: 43.30, b: 45.70, f: seQuedoQuieta,         chip: null },
  { a: 45.70, b: 48.95, f: laPregunta,            chip: null },
  { a: 48.95, b: 52.10, f: sinNombre,             chip: null },
  { a: 52.10, b: 54.70, f: nadieLaVinoABuscar,    chip: null },
  { a: 54.70, b: 58.30, f: pasaDeVerdad,          chip: 'DATO REAL' },
  { a: 58.30, b: 61.90, f: loEntierraElEstado,    chip: 'DATO REAL' },
  { a: 61.90, b: 65.60, f: elRecorte,             chip: 'DATO REAL' },
  { a: 65.60, b: 69.40, f: estacasEnVezDeCruces,  chip: 'DATO REAL' },
  { a: 69.40, b: 72.70, f: alVoltearse,           chip: null },
  { a: 72.70, b: 75.50, f: tierraFresca,          chip: null },
  { a: 75.50, b: 79.95, f: alguienLaTrajo,        chip: null },
  { a: 79.95, b: 81.85, f: quePasaAhora,          chip: null },
  { a: 81.85, b: 86.95, f: opcionA,               chip: null },
  { a: 86.95, b: 91.55, f: opcionB,               chip: null },
  { a: 91.55, b: 199.0, f: llamadas,              chip: null },
];

module.exports = { SHOTS, W, H, G };
