'use strict';
// EL ESPÍRITU DE OVIEDO — PARTE 1: el pueblo que desapareció en 1966 y el
// patio del liceo que nadie cruza pasadas las siete.
// Planos propios: ninguno reutilizado de las sagas anteriores.
const A = require('./art.js');
const P = require('./props.js');
const N = require('./props_novenario.js');
const K = require('./props_colonial.js');
const M = require('./props_moca.js');
const O = require('./props_oviedo.js');
const { C } = A;

const W = 720, H = 1280, G = 793;
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function pushIn(ctx, lt, dur, from, to, cx, cy) {
  const k = from + (to - from) * ease(lt / Math.max(dur, 0.01));
  ctx.translate(cx == null ? W / 2 : cx, cy == null ? H * 0.42 : cy);
  ctx.scale(k, k);
  ctx.translate(-(cx == null ? W / 2 : cx), -(cy == null ? H * 0.42 : cy));
}
function rot(ctx, texto, y, opt = {}) {
  P.labelChip(ctx, texto, 360, y == null ? 196 : y, Object.assign({ size: 34 }, opt));
}
function rotAmarillo(ctx, texto, y, size) {
  P.labelChip(ctx, texto, 360, y == null ? 196 : y, {
    size: size || 34, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });
}
function noche(ctx, opt = {}) {
  O.cieloNoche(ctx, W, H, opt);
  P.mountain(ctx, 150, opt.hor || 470, 480, 140, '#241a44');
  P.mountain(ctx, 600, opt.hor || 470, 420, 110, '#1f1740');
}

// ======================================= 1. GANCHO (0.00 – 3.40)
// La noche del ciclón: casas de madera, palmas dobladas, lluvia de lado.
function ciclonPueblo(ctx, t, lt, d) {
  O.cieloCiclon(ctx, W, H, t);
  P.ground(ctx, W, H, G, '#3b2d4e', '#2d2240');
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.10, 360, 700);
  P.palm(ctx, 90, G + 10, 1.05, t * 2.4, true);
  P.palm(ctx, 640, G + 20, 0.9, t * 2.4 + 1.6, true);
  O.filaCasas(ctx, W, G, 0.95, { luz: true });
  ctx.restore();
  P.rain(ctx, W, H, t, 150);
  P.fog(ctx, W, H, t, 0.2);
  rot(ctx, 'SEPTIEMBRE DE 1966', 186);
  P.vignette(ctx, W, H, 0.5);
}

// ======================================= 2. desapareció entero (3.40 – 6.30)
function desaparecioEntero(ctx, t, lt, d) {
  O.cieloAmanecer(ctx, W, H);
  P.ground(ctx, W, H, G, '#6a5160', '#4e3b4e');
  ctx.save(); pushIn(ctx, lt, d, 1.12, 1.0, 360, 720);
  O.filaCasas(ctx, W, G, 0.95, { ruina: true });
  P.debris(ctx, 220, G - 20, 1.1, t);
  P.debris(ctx, 520, G - 10, 0.95, t + 2);
  P.palm(ctx, 90, G + 10, 1.0, t * 0.6, true);
  ctx.restore();
  P.fog(ctx, W, H, t, 0.22);
  rotAmarillo(ctx, 'EL PUEBLO ENTERO', 186);
  P.vignette(ctx, W, H, 0.42);
}

// ======================================= 3. lo levantaron otra vez (6.30 – 8.40)
function loLevantaronOtraVez(ctx, t, lt, d) {
  O.cieloDia(ctx, W, H);
  P.cloud(ctx, 180, 190, 1.1, 'rgba(255,255,255,0.85)');
  P.cloud(ctx, 560, 150, 0.9, 'rgba(255,255,255,0.7)');
  P.ground(ctx, W, H, G, '#6f8a52', '#55693f');
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 700);
  O.filaCasas(ctx, W, G, 0.95, { col: '#c98f62', roof: '#b9c3c9' });
  P.palm(ctx, 660, G + 10, 0.95, t, false);
  ctx.restore();
  rot(ctx, 'LO LEVANTARON OTRA VEZ', 186);
  P.vignette(ctx, W, H, 0.3);
}

// ======================================= 4. 2018 (8.40 – 11.10)
function dosMilDieciocho(ctx, t, lt, d) {
  noche(ctx, { hor: 500 });
  P.ground(ctx, W, H, G, '#403252', '#2f2542');
  O.filaCasas(ctx, W, 690, 0.58, { xs: [90, 620], luz: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 700);
  ctx.beginPath(); A.rr(ctx, 170, 470, 380, 390, 10);
  A.fs(ctx, '#7a5a3c', 6);
  O.puertaTrancada(ctx, 360, 846, 2.1, ease(clamp((lt - 0.5) / 1.1, 0, 1)));
  ctx.restore();
  P.fog(ctx, W, H, t, 0.2);
  rotAmarillo(ctx, '2018', 186, 40);
  P.vignette(ctx, W, H, 0.5);
}

// ======================================= 5. a las siete (11.10 – 13.10)
function alasSiete(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 20 });
  P.ground(ctx, W, H, G, '#3a2e4c', '#2b2140');
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.0, 360, 560);
  K.reloj(ctx, 360, 560, 2.3, 7, 0);
  ctx.restore();
  O.filaCasas(ctx, W, G, 0.8, { xs: [120, 600], luz: false });
  P.fog(ctx, W, H, t, 0.18);
  rot(ctx, 'LAS SIETE DE LA NOCHE', 186);
  P.vignette(ctx, W, H, 0.5);
}

// ============================ 6. GANCHO DE RETENCIÓN (13.10 – 18.26)
// El patio del liceo, vacío. La pregunta que no se responde hasta el final.
function patioDeNoche(ctx, t, lt, d) {
  noche(ctx, { hor: 470, estrellas: 26 });
  O.pisoPatio(ctx, W, H, 640);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.12, 360, 620);
  O.liceoFachada(ctx, 360, 648, 1.0, { luz: false });
  O.verjaTubos(ctx, -20, 740, 700, { h: 92 });
  O.canasta(ctx, 580, 760, 0.8);
  ctx.restore();
  P.fog(ctx, W, H, t, 0.3);
  rotAmarillo(ctx, '¿QUÉ SE OYE EN ESE PATIO?', 182);
  P.vignette(ctx, W, H, 0.55);
}

// ======================================= 7. quién es Yoel (18.26 – 21.30)
function quienEsYoel(ctx, t, lt, d) {
  noche(ctx, { hor: 500 });
  O.pisoPatio(ctx, W, H, 660, { col: '#443a5c' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 700);
  O.liceoFachada(ctx, 360, 640, 0.8, { luz: true });
  O.yoel(ctx, { x: 360, y: G + 90, s: 1.25, mood: 'calm', t });
  ctx.restore();
  rot(ctx, 'YOEL · QUINCE AÑOS', 176);
  P.vignette(ctx, W, H, 0.42);
}

// ======================================= 8. dónde es Oviedo (21.30 – 24.58)
function dondeEsOviedo(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#1d1538'], [1, '#2f2350']]);
  ctx.fillRect(0, 0, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 620);
  P.hispaniola(ctx, 360, 580, 1.5, { col: '#4a3a6b' });
  P.labelChip(ctx, 'REPÚBLICA DOMINICANA', 470, 500, { size: 20, bg: 'rgba(28,16,48,0.9)' });
  P.pin(ctx, 288, 652, 1.5, t, '#ffd84d');
  ctx.restore();
  M.fichaDato(ctx, 360, 862, 600, [
    'OVIEDO, PEDERNALES',
    'lo más al sur del país',
  ], { size: 30 });
  rot(ctx, 'DONDE PASA ESTO', 186);
  P.vignette(ctx, W, H, 0.4);
}

// ======================================= 9. la profesora (24.58 – 27.40)
function laProfesora(ctx, t, lt, d) {
  O.aulaInterior(ctx, W, H, 700);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 640);
  O.pizarra(ctx, 290, 350, 1.05, 'A LA CASA');
  O.pupitre(ctx, 600, 880, 1.2);
  O.profesora(ctx, { x: 270, y: 870, s: 1.5, mood: 'worried', t });
  ctx.restore();
  rot(ctx, 'LOS MANDA TEMPRANO', 176);
  P.vignette(ctx, W, H, 0.42);
}

// ================================== 10. no explica por qué (27.40 – 30.02)
function noExplicaPorQue(ctx, t, lt, d) {
  O.aulaInterior(ctx, W, H, 700, { alto: '#413a63', bajo: '#554a76' });
  ctx.save(); pushIn(ctx, lt, d, 1.08, 1.0, 360, 680);
  O.pupitre(ctx, 120, 900, 1.0);
  O.yoel(ctx, { x: 300, y: 880, s: 1.45, mood: 'worried', t, pose: 'shrug' });
  O.profesora(ctx, { x: 590, y: 846, s: 1.15, flip: true, mood: 'sad', t });
  ctx.restore();
  rot(ctx, 'NO EXPLICA POR QUÉ', 176);
  P.vignette(ctx, W, H, 0.45);
}

// ======================================= 11. la cocina (30.02 – 32.66)
function laCocina(ctx, t, lt, d) {
  O.cocinaInterior(ctx, W, H, 720);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 700);
  O.fogon(ctx, 150, 880, 1.25, t);
  O.mercedes(ctx, { x: 430, y: 900, s: 1.45, mood: 'sad', t });
  ctx.restore();
  rot(ctx, 'MERCEDES · SU ABUELA', 176);
  P.vignette(ctx, W, H, 0.44);
}

// ============================= 12. tenía ocho años (32.66 – 35.90)
function mercedesNinaFlash(ctx, t, lt, d) {
  O.cieloCiclon(ctx, W, H, t * 0.6);
  P.ground(ctx, W, H, G, '#4a3a52', '#36293f');
  ctx.save(); ctx.globalAlpha = 0.95;
  pushIn(ctx, lt, d, 1.0, 1.1, 360, 720);
  O.filaCasas(ctx, W, 720, 0.7, { xs: [110, 610], luz: true });
  O.mercedesNina(ctx, { x: 360, y: 860, s: 2.1, mood: 'worried', t });
  ctx.restore();
  P.rain(ctx, W, H, t, 110);
  ctx.fillStyle = 'rgba(40,26,74,0.34)'; ctx.fillRect(0, 0, W, H);
  rot(ctx, 'TENÍA OCHO AÑOS', 176);
  P.vignette(ctx, W, H, 0.5);
}

// ============================= 13. eso está documentado (35.90 – 38.18)
function estaDocumentado(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#1d1538'], [1, '#30254f']]);
  ctx.fillRect(0, 0, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.0, 360, 600);
  K.documento(ctx, 360, 580, 1.5, { title: 'ARCHIVO DE PRENSA', rot: -0.05 });
  ctx.restore();
  rotAmarillo(ctx, 'ESTO SÍ ESTÁ DOCUMENTADO', 182);
  P.vignette(ctx, W, H, 0.4);
}

// ================================= 14. Inés entró (38.18 – 41.60)
function inesEntro(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#17122f'], [1, '#2b2350']]);
  ctx.fillRect(0, 0, W, H);
  P.hispaniola(ctx, 360, 600, 1.4, { col: '#3f3360', borde: '#6b53c4' });
  O.espiralCiclon(ctx, 300, 700, 1.5, t, ease(clamp(lt / 0.8, 0, 1)));
  M.fichaDato(ctx, 360, 862, 620, [
    'HURACÁN INÉS',
    '29 de septiembre de 1966',
  ], { size: 30 });
  rot(ctx, 'ENTRÓ POR EL SUR', 186);
  P.vignette(ctx, W, H, 0.42);
}

// ============================== 15. categoría cinco (41.60 – 44.40)
function categoriaCinco(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#1b1436'], [1, '#2e2450']]);
  ctx.fillRect(0, 0, W, H);
  O.espiralCiclon(ctx, 360, 560, 2.2, t, 1);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 360, 560); ctx.restore();
  P.bigNumber(ctx, '5', 360, 600, 170, '#ffd84d');
  M.fichaDato(ctx, 360, 862, 600, [
    'CATEGORÍA CINCO',
    'según la prensa de entonces',
  ], { size: 30 });
  P.vignette(ctx, W, H, 0.42);
}

// ================================== 16. el Listín (44.40 – 47.14)
function elListin(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#1d1538'], [1, '#33274f']]);
  ctx.fillRect(0, 0, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.09, 360, 580);
  M.recortePrensa(ctx, 360, 580, 1.35, -0.03, 'LISTÍN DIARIO', '48 MUERTOS');
  ctx.restore();
  M.fichaDato(ctx, 360, 870, 620, [
    'LO QUE PUBLICÓ EL LISTÍN',
    'cuarenta y ocho muertos',
  ], { size: 30 });
  P.vignette(ctx, W, H, 0.4);
}

// ============================ 17. no quedó nada de pie (47.14 – 49.70)
function noQuedoNada(ctx, t, lt, d) {
  O.cieloAmanecer(ctx, W, H);
  P.ground(ctx, W, H, G, '#6a5160', '#4b394c');
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 740);
  O.filaCasas(ctx, W, 820, 1.3, { ruina: true, xs: [130, 420, 660] });
  P.debris(ctx, 400, 790, 1.5, t);
  ctx.restore();
  P.fog(ctx, W, H, t, 0.22);
  rot(ctx, 'NO QUEDÓ CASI NADA', 186);
  P.vignette(ctx, W, H, 0.44);
}

// ========================= 18. solo el ayuntamiento (49.70 – 52.34)
function soloElAyuntamiento(ctx, t, lt, d) {
  O.cieloAmanecer(ctx, W, H);
  P.ground(ctx, W, H, G, '#6a5160', '#4b394c');
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 360, 700);
  O.ayuntamiento(ctx, 360, 860, 1.9, { grietas: true });
  P.debris(ctx, 95, 840, 1.1, t);
  P.debris(ctx, 650, 846, 1.0, t + 1.4);
  ctx.restore();
  rotAmarillo(ctx, 'SOLO EL AYUNTAMIENTO', 182);
  P.vignette(ctx, W, H, 0.42);
}

// ====================== 19. lejos de la laguna (52.34 – 56.58)
function lejosDeLaLaguna(ctx, t, lt, d) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#17122f'], [1, '#2a2148']]);
  ctx.fillRect(0, 0, W, H);
  O.mapaOviedo(ctx, 300, 430, 1.15);
  const k = ease(clamp((lt - 0.4) / 1.4, 0, 1));
  // el pueblo que se mueve al oeste
  ctx.save();
  const x0 = 520, x1 = 180, x = x0 + (x1 - x0) * k;
  ctx.globalAlpha = 0.45;
  P.woodHouse(ctx, x0, 740, 0.72, { roof: '#6f6880', col: '#5c4a3c' });
  ctx.restore();
  P.woodHouse(ctx, x, 740, 0.78, { roof: '#b9c3c9', col: '#c98f62' });
  ctx.save();
  ctx.setLineDash([14, 10]); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd84d'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0 - 40, 772); ctx.lineTo(x1 + 50, 772); ctx.stroke();
  ctx.restore();
  M.fichaDato(ctx, 360, 886, 640, [
    'DOS AÑOS DESPUÉS',
    'lo reconstruyeron más al oeste',
  ], { size: 29 });
  rot(ctx, 'LO MOVIERON DE SITIO', 186);
  P.vignette(ctx, W, H, 0.4);
}

// =========================== 20. dos Oviedos (56.58 – 60.98)
function dosOviedos(ctx, t, lt, d) {
  noche(ctx, { hor: 420, estrellas: 22 });
  const k = ease(clamp((lt - 0.5) / 1.6, 0, 1));
  O.corteDosPueblos(ctx, W, H, 620, t, { k });
  ctx.save(); ctx.globalAlpha = 1;
  O.filaCasas(ctx, W, 620, 0.6, { xs: [160, 400, 620], col: '#c98f62', roof: '#b9c3c9' });
  ctx.restore();
  P.labelChip(ctx, 'EL DE AHORA', 180, 560, { size: 24, bg: 'rgba(255,216,77,0.95)', fg: '#1c1030' });
  if (k > 0.3) {
    ctx.save(); ctx.globalAlpha = (k - 0.3) / 0.7;
    P.labelChip(ctx, 'Y EL DE DEBAJO', 470, 836, { size: 24, bg: 'rgba(123,63,228,0.96)' });
    ctx.restore();
  }
  rotAmarillo(ctx, 'DOS OVIEDOS', 182, 38);
  P.vignette(ctx, W, H, 0.5);
}

// ================= 21. el liceo sobre el pueblo viejo (60.98 – 65.00)
function elLiceoEncima(ctx, t, lt, d) {
  noche(ctx, { hor: 430, estrellas: 20 });
  O.corteDosPueblos(ctx, W, H, 660, t, { k: 1 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 620);
  O.liceoFachada(ctx, 360, 660, 0.95, { luz: false });
  ctx.restore();
  ctx.save();
  ctx.setLineDash([12, 9]); ctx.lineWidth = 4.5; ctx.strokeStyle = '#ffd84d';
  ctx.beginPath(); ctx.moveTo(40, 666); ctx.lineTo(680, 666); ctx.stroke();
  ctx.restore();
  P.labelChip(ctx, 'EL PUEBLO VIEJO', 360, 880, { size: 26, bg: 'rgba(123,63,228,0.96)' });
  rot(ctx, 'EL LICEO QUEDÓ ENCIMA', 182);
  P.vignette(ctx, W, H, 0.5);
}

// ====================== 22. se oye gente (65.00 – 68.10)
function seOyeGente(ctx, t, lt, d) {
  noche(ctx, { hor: 480, estrellas: 18 });
  O.pisoPatio(ctx, W, H, 650);
  O.verjaTubos(ctx, -20, 740, 700, { h: 86 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 700);
  O.siluetasHablando(ctx, [200, 330, 470], 880, 1.15, t, ease(clamp(lt / 1.0, 0, 1)));
  ctx.restore();
  O.ondasSonido(ctx, 330, 700, t, ease(clamp((lt - 0.5) / 0.8, 0, 1)), '#ffd84d');
  P.fog(ctx, W, H, t, 0.3);
  rot(ctx, 'GENTE HABLANDO BAJITO', 182);
  P.vignette(ctx, W, H, 0.55);
}

// ==================== 23. como en un velorio (68.10 – 71.00)
function comoEnUnVelorio(ctx, t, lt, d) {
  noche(ctx, { hor: 500, estrellas: 14 });
  O.pisoPatio(ctx, W, H, 660, { col: '#3a3150' });
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.0, 360, 740);
  O.siluetasHablando(ctx, [150, 270, 450, 570], 900, 1.0, t, 1);
  M.velon(ctx, 230, 940, 1.2, t, 1);
  M.velon(ctx, 360, 952, 1.3, t + 0.7, 1);
  M.velon(ctx, 492, 940, 1.2, t + 1.3, 1);
  ctx.restore();
  P.fog(ctx, W, H, t, 0.26);
  rotAmarillo(ctx, 'COMO EN UN VELORIO', 182);
  P.vignette(ctx, W, H, 0.52);
}

// ======================== 24. la regla (71.00 – 75.62)
function laRegla(ctx, t, lt, d) {
  N.interiorCasa(ctx, W, H, 720, {});
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 740);
  O.camaEnfermo(ctx, 370, 770, 1.5, t);
  ctx.restore();
  M.fichaDato(ctx, 360, 876, 650, [
    'AL QUE SE QUEDA A ESCUCHAR',
    'se le enferma alguien de su casa',
  ], { size: 28, acento: '#ffd84d' });
  rot(ctx, 'LA REGLA DEL PATIO', 182);
  P.vignette(ctx, W, H, 0.45);
}

// =============== 25. las siete menos cinco (75.62 – 79.54)
function sieteMenosCinco(ctx, t, lt, d) {
  O.aulaInterior(ctx, W, H, 690, { alto: '#2f2a4e', bajo: '#413761' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 700);
  O.pizarra(ctx, 250, 330, 0.9, '');
  O.pupitre(ctx, 150, 900, 1.0);
  O.yoel(ctx, { x: 400, y: 880, s: 1.45, mood: 'worried', t, pose: 'walk' });
  ctx.restore();
  K.reloj(ctx, 572, 350, 1.5, 6, 55);
  rot(ctx, 'LAS SIETE MENOS CINCO', 176);
  P.vignette(ctx, W, H, 0.48);
}

// =============== 26. el patio estaba vacío (79.54 – 83.38)
function elPatioEstabaVacio(ctx, t, lt, d) {
  noche(ctx, { hor: 470, estrellas: 22 });
  O.pisoPatio(ctx, W, H, 640);
  O.verjaTubos(ctx, -20, 740, 690, { h: 90 });
  O.canasta(ctx, 600, 752, 0.75);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 360, 760);
  O.yoel(ctx, { x: 290, y: G + 120, s: 1.25, mood: 'worried', t, flip: false });
  ctx.restore();
  O.ondasSonido(ctx, 520, 690, t, ease(clamp((lt - 1.2) / 0.8, 0, 1)), '#ffd84d');
  P.fog(ctx, W, H, t, 0.3);
  rotAmarillo(ctx, 'Y SE OÍA', 182, 38);
  P.vignette(ctx, W, H, 0.55);
}

// ================== 27. la pregunta (83.38 – 84.98)
function queHaceYoel(ctx, t, lt, d) {
  noche(ctx, { hor: 500, estrellas: 16 });
  O.pisoPatio(ctx, W, H, 660);
  ctx.save(); ctx.globalAlpha = 0.9;
  O.yoel(ctx, { x: 360, y: G + 130, s: 1.3, mood: 'worried', t });
  ctx.restore();
  ctx.fillStyle = 'rgba(14,8,28,0.5)'; ctx.fillRect(0, 0, W, H);
  rotAmarillo(ctx, '¿QUÉ HACE YOEL?', 300, 46);
  P.vignette(ctx, W, H, 0.5);
}

// ================== 28-29. las opciones (84.98 – 91.54)
function opciones(ctx, t, lt, d, mostrarB) {
  noche(ctx, { hor: 500, estrellas: 16 });
  O.pisoPatio(ctx, W, H, 660);
  O.verjaTubos(ctx, -20, 740, 700, { h: 86 });
  ctx.save(); ctx.globalAlpha = 0.95;
  O.yoel(ctx, { x: 360, y: G + 120, s: 1.2, mood: 'worried', t });
  O.siluetasHablando(ctx, [180, 540], 880, 0.95, t, 0.8);
  ctx.restore();
  O.ondasSonido(ctx, 520, 700, t, 0.8, '#ffd84d');
  ctx.fillStyle = 'rgba(14,8,28,0.42)'; ctx.fillRect(0, 0, W, H);
  P.vignette(ctx, W, H, 0.5);
}
function opcionA(ctx, t, lt, d) {
  opciones(ctx, t, lt, d, false);
  rot(ctx, '¿QUÉ HACE YOEL?', 182);
  K.tarjetaOpcion(ctx, 360, 1090, 640, 'A', 'Yoel se para a escuchar',
    { badge: '#d4493f', size: 27 });
}
function opcionB(ctx, t, lt, d) {
  opciones(ctx, t, lt, d, true);
  rot(ctx, '¿QUÉ HACE YOEL?', 182);
  K.tarjetaOpcion(ctx, 360, 1090, 640, 'A', 'Yoel se para a escuchar',
    { badge: '#d4493f', size: 27 });
  const k = ease(clamp(lt / 0.45, 0, 1));
  ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 20);
  K.tarjetaOpcion(ctx, 360, 1205, 640, 'B', 'Yoel corre a buscar a Mercedes',
    { badge: '#2d58a8', size: 25 });
  ctx.restore();
}

// ======================= 30. llamadas finales (91.54 – fin)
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
  noche(ctx, { hor: 500, estrellas: 16 });
  O.pisoPatio(ctx, W, H, 660);
  ctx.save(); ctx.globalAlpha = 0.55;
  O.liceoFachada(ctx, 360, 660, 0.9, { luz: false });
  ctx.restore();
  ctx.fillStyle = 'rgba(14,8,28,0.80)'; ctx.fillRect(0, 0, W, H);

  P.labelChip(ctx, 'EL ESPÍRITU DE OVIEDO · PARTE 1', 360, 160, {
    size: 26, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });

  filaLlamada(ctx, 360, 300, 620, 'bocadillo', 'COMENTA A o B',
    'tu voto decide lo que pasa mañana', ease(clamp((lt - 0.2) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 430, 620, 'flecha', 'MÁNDASELO',
    'al que se encierra temprano', ease(clamp((lt - 1.4) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 560, 620, 'mas', 'SÍGUEME',
    'para más leyendas', ease(clamp((lt - 2.6) / 0.5, 0, 1)));

  K.tarjetaOpcion(ctx, 360, 1090, 640, 'A', 'Yoel se para a escuchar',
    { badge: '#d4493f', size: 27 });
  K.tarjetaOpcion(ctx, 360, 1205, 640, 'B', 'Yoel corre a buscar a Mercedes',
    { badge: '#2d58a8', size: 25 });
  P.vignette(ctx, W, H, 0.42);
}

const SHOTS = [
  { a:  0.00, b:  3.40, f: ciclonPueblo,         chip: null },
  { a:  3.40, b:  6.30, f: desaparecioEntero,    chip: null },
  { a:  6.30, b:  8.40, f: loLevantaronOtraVez,  chip: null },
  { a:  8.40, b: 11.10, f: dosMilDieciocho,      chip: null },
  { a: 11.10, b: 13.10, f: alasSiete,            chip: null },
  { a: 13.10, b: 18.26, f: patioDeNoche,         chip: null },
  { a: 18.26, b: 21.30, f: quienEsYoel,          chip: 'LEYENDA' },
  { a: 21.30, b: 24.58, f: dondeEsOviedo,        chip: 'LEYENDA' },
  { a: 24.58, b: 27.40, f: laProfesora,          chip: null },
  { a: 27.40, b: 30.02, f: noExplicaPorQue,      chip: null },
  { a: 30.02, b: 32.66, f: laCocina,             chip: null },
  { a: 32.66, b: 35.90, f: mercedesNinaFlash,    chip: null },
  { a: 35.90, b: 38.18, f: estaDocumentado,      chip: 'DATO REAL' },
  { a: 38.18, b: 41.60, f: inesEntro,            chip: 'DATO REAL' },
  { a: 41.60, b: 44.40, f: categoriaCinco,       chip: 'DATO REAL' },
  { a: 44.40, b: 47.14, f: elListin,             chip: 'DATO REAL' },
  { a: 47.14, b: 49.70, f: noQuedoNada,          chip: 'DATO REAL' },
  { a: 49.70, b: 52.34, f: soloElAyuntamiento,   chip: 'DATO REAL' },
  { a: 52.34, b: 56.58, f: lejosDeLaLaguna,      chip: 'DATO REAL' },
  { a: 56.58, b: 60.98, f: dosOviedos,           chip: null },
  { a: 60.98, b: 65.00, f: elLiceoEncima,        chip: 'LEYENDA' },
  { a: 65.00, b: 68.10, f: seOyeGente,           chip: 'LEYENDA' },
  { a: 68.10, b: 71.00, f: comoEnUnVelorio,      chip: 'LEYENDA' },
  { a: 71.00, b: 75.62, f: laRegla,              chip: 'LEYENDA' },
  { a: 75.62, b: 79.54, f: sieteMenosCinco,      chip: null },
  { a: 79.54, b: 83.38, f: elPatioEstabaVacio,   chip: null },
  { a: 83.38, b: 84.98, f: queHaceYoel,          chip: null },
  { a: 84.98, b: 88.02, f: opcionA,              chip: null },
  { a: 88.02, b: 91.54, f: opcionB,              chip: null },
  { a: 91.54, b: 199.0, f: llamadas,             chip: null },
];

module.exports = { SHOTS, W, H };
