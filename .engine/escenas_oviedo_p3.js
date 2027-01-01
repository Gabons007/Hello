'use strict';
// EL ESPÍRITU DE OVIEDO — PARTE 3: Yoel cava en el patio del liceo y
// encuentra el piso de una casa del pueblo que borró el ciclón de 1966.
// Encuadres propios: ninguno repetido de las partes 1 y 2.
const A = require('./art.js');
const P = require('./props.js');
const K = require('./props_colonial.js');
const O = require('./props_oviedo.js');
const Q = require('./props_oviedo_p2.js');
const R = require('./props_oviedo_p3.js');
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
  P.labelChip(ctx, texto, 360, y == null ? 186 : y, Object.assign({ size: 32 }, opt));
}
function rotAmarillo(ctx, texto, y, size) {
  P.labelChip(ctx, texto, 360, y == null ? 186 : y, {
    size: size || 32, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });
}
function noche(ctx, opt = {}) {
  O.cieloNoche(ctx, W, H, opt);
  P.mountain(ctx, 120, opt.hor || 480, 450, 128, '#221a42');
  P.mountain(ctx, 590, opt.hor || 480, 410, 100, '#1d1540');
}

// ===================== 1. GANCHO (0.00 – 3.58)
// El suelo del patio en picado, con sus juntas y una grieta. Nada más.
// Se entiende con el sonido apagado: el rótulo pregunta por lo de debajo.
function sueloDelPatio(ctx, t, lt, d) {
  O.cieloNoche(ctx, W, H, { hor: 300, estrellas: 10 });
  ctx.save();
  pushIn(ctx, lt, d, 1.0, 1.10, 360, 760);
  // cemento visto casi desde arriba
  ctx.fillStyle = P.grad(ctx, 0, 300, 0, H, [[0, '#3a3354'], [1, '#221c38']]);
  ctx.fillRect(0, 300, W, H - 300);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 4;
  for (let i = 0; i <= 5; i++) {
    const yy = 340 + i * 150;
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
  }
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(360 + i * 130, 300); ctx.lineTo(360 + i * 320, H); ctx.stroke();
  }
  ctx.restore();
  P.crack(ctx, 300, 640, 1.6, 3);
  P.crack(ctx, 470, 820, 1.2, 7);
  R.ondasDelSuelo(ctx, 360, 840, t, ease(clamp((lt - 1.5) / 1.0, 0, 1)) * 0.7);
  ctx.restore();
  P.fog(ctx, W, H, t, 0.2);
  rotAmarillo(ctx, 'DEBAJO DE ESTE PATIO', 186);
  P.vignette(ctx, W, H, 0.5);
}

// ===================== 2. nadie lo ha cavado (3.58 – 5.60)
function nadieLoHaCavado(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 16 });
  O.pisoPatio(ctx, W, H, 660);
  ctx.save(); ctx.globalAlpha = 0.55;
  O.liceoFachada(ctx, 360, 660, 0.82, { luz: false });
  ctx.restore();
  O.verjaTubos(ctx, 40, 680, 700, { h: 150, col: '#463d68' });
  R.pala(ctx, 560, 700, 1.0, 0.22);
  P.fog(ctx, W, H, t, 0.2);
  rot(ctx, 'NADIE LO HA CAVADO', 186);
  P.vignette(ctx, W, H, 0.48);
}

// ===================== 3. retención, pregunta 1 (5.60 – 8.55)
function preguntaUno(ctx, t, lt, d) {
  O.cieloNoche(ctx, W, H, { hor: 420, estrellas: 22 });
  R.corteBajoElPatio(ctx, W, H, 430, t, 0);
  ctx.save();
  ctx.globalAlpha = 0.5 + Math.sin(t * 2.2) * 0.12;
  ctx.font = '700 150px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 16; ctx.strokeStyle = A.OUT; ctx.lineJoin = 'round';
  ctx.strokeText('?', 360, 760); ctx.fillStyle = '#ffd84d'; ctx.fillText('?', 360, 760);
  ctx.restore();
  P.fog(ctx, W, H, t, 0.26);
  rotAmarillo(ctx, '¿QUÉ HAY DEBAJO DEL PATIO?', 186, 29);
  P.vignette(ctx, W, H, 0.5);
}

// ===================== 4. retención, pregunta 2 (8.55 – 11.45)
function preguntaDos(ctx, t, lt, d) {
  O.cieloNoche(ctx, W, H, { hor: 420, estrellas: 18 });
  R.corteBajoElPatio(ctx, W, H, 430, t, clamp((lt - 0.3) / 1.2, 0, 1) * 0.55);
  P.fog(ctx, W, H, t, 0.24);
  rotAmarillo(ctx, '¿Y DE QUIÉN ERA?', 186, 31);
  P.vignette(ctx, W, H, 0.5);
}

// ===================== 5. quién es Yoel (11.45 – 14.45)
function quienEsYoel(ctx, t, lt, d) {
  noche(ctx, { hor: 540, estrellas: 14 });
  O.pisoPatio(ctx, W, H, 740, { col: '#3a3153' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 700);
  ctx.save(); ctx.globalAlpha = 0.62;
  O.liceoFachada(ctx, 360, 700, 0.74, { luz: true });
  ctx.restore();
  O.yoel(ctx, { x: 360, y: G, s: 1.5, t, pose: 'stand', mood: 'worry' });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.16);
  rot(ctx, 'YOEL · 15 AÑOS', 180);
  P.vignette(ctx, W, H, 0.46);
}

// ===================== 6. dónde queda Oviedo (14.45 – 17.25)
function dondeQuedaOviedo(ctx, t, lt, d) {
  O.cieloNoche(ctx, W, H, { hor: 1280, estrellas: 26 });
  ctx.save();
  ctx.translate(360, 700); ctx.scale(1.02, 1.02); ctx.translate(-360, -700);
  P.hispaniola(ctx, 360, 700, 1.22, { col: '#3f3566', costa: '#6a5ba0' });
  ctx.restore();
  const k = ease(clamp((lt - 0.5) / 0.8, 0, 1));
  if (k > 0.02) {
    ctx.save(); ctx.globalAlpha = k;
    P.pin(ctx, 318, 772, 1.05, t, '#ffd84d');
    ctx.restore();
  }
  rot(ctx, 'OVIEDO · PEDERNALES', 180);
  if (k > 0.5) rotAmarillo(ctx, 'LO MÁS AL SUR DEL PAÍS', 268, 27);
  P.vignette(ctx, W, H, 0.4);
}

// ===================== 7. ganó la B (17.90 – 21.80)
function ganoLaB(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 18 });
  O.pisoPatio(ctx, W, H, 700);
  ctx.fillStyle = 'rgba(14,8,28,0.68)'; ctx.fillRect(0, 0, W, H);
  const k = ease(clamp(lt / 0.6, 0, 1));
  ctx.save(); ctx.globalAlpha = k;
  K.tarjetaOpcion(ctx, 360, 560, 620, 'B', 'Yoel busca qué hay enterrado',
    { badge: '#2d58a8', size: 27 });
  ctx.restore();
  if (lt > 0.9) {
    ctx.save();
    const kk = ease(clamp((lt - 0.9) / 0.5, 0, 1));
    ctx.globalAlpha = kk;
    P.labelChip(ctx, 'GANÓ LA B', 360, 700, {
      size: 40, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
    });
    ctx.restore();
  }
  rot(ctx, 'USTEDES VOTARON', 186);
  P.vignette(ctx, W, H, 0.42);
}

// ===================== 8. las siete en el patio (21.80 – 26.80)
function lasSieteEnElPatio(ctx, t, lt, d) {
  noche(ctx, { hor: 500, estrellas: 12 });
  O.pisoPatio(ctx, W, H, 620, { col: '#3a3153' });
  ctx.fillStyle = P.grad(ctx, 0, 320, 0, 740, [[0, 'rgba(126,98,196,0)'], [0.5, 'rgba(126,98,196,0.26)'],
    [1, 'rgba(126,98,196,0)']]);
  ctx.fillRect(0, 320, W, 420);
  Q.coroRezando(ctx, [130, 250, 370, 490, 606], 660, 0.66, t, 0.9);
  R.relojSiete(ctx, 586, 430, 0.92, t);
  P.fog(ctx, W, H, t, 0.24);
  rot(ctx, 'PASADAS LAS SIETE', 180);
  if (lt > 1.6) rotAmarillo(ctx, 'SE OYE GENTE REZANDO', 268, 27);
  P.vignette(ctx, W, H, 0.5);
}

// ===================== 9. la regla del pueblo (26.80 – 31.50)
function laRegla(ctx, t, lt, d) {
  noche(ctx, { hor: 560, estrellas: 10 });
  O.pisoPatio(ctx, W, H, 780, { col: '#322b4c' });
  // la oreja que escucha, y la casa con un enfermo dentro
  ctx.save(); ctx.globalAlpha = 0.9;
  Q.coroRezando(ctx, [150, 252], 700, 0.5, t, 0.7, { alpha: 0.5 });
  ctx.restore();
  Q.casaVentanaEncendida(ctx, 500, 760, 0.92, 1);
  const k = ease(clamp((lt - 1.3) / 0.9, 0, 1));
  if (k > 0.02) {
    ctx.save(); ctx.globalAlpha = k;
    O.camaEnfermo(ctx, 500, 700, 0.5, t);
    ctx.restore();
  }
  P.fog(ctx, W, H, t, 0.2);
  rot(ctx, 'AL QUE SE PARA A ESCUCHAR…', 180, { size: 28 });
  if (k > 0.4) rotAmarillo(ctx, 'SE LE ENFERMA ALGUIEN DE SU CASA', 262, 24);
  P.vignette(ctx, W, H, 0.5);
}

// ===================== 10. Mercedes con fiebre (31.50 – 34.25)
function mercedesConFiebre(ctx, t, lt, d) {
  O.cocinaInterior(ctx, W, H, 900);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 300, 760);
  Q.mercedesEnCama(ctx, 470, 880, 1.22, t);
  // Yoel mirándola desde los pies de la cama: encuadre propio de esta parte
  ctx.save(); ctx.globalAlpha = 0.97;
  O.yoel(ctx, { x: 146, y: 980, s: 1.12, t, pose: 'stand', mood: 'worry', flip: true });
  ctx.restore();
  ctx.restore();
  P.fog(ctx, W, H, t, 0.12);
  rot(ctx, 'MERCEDES · SU ABUELA', 180, { size: 29 });
  rotAmarillo(ctx, 'AMANECIÓ CON FIEBRE', 262, 27);
  P.vignette(ctx, W, H, 0.44);
}

// ===================== 11. sale con la pala (34.25 – 37.20)
function saleConLaPala(ctx, t, lt, d) {
  noche(ctx, { hor: 560, estrellas: 20 });
  Q.calleNoche(ctx, W, H, 820, t);
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.0, 330, 760);
  O.yoel(ctx, { x: 318, y: 860, s: 1.28, t, pose: 'walk' });
  R.pala(ctx, 392, 836, 0.9, 0.38);
  ctx.restore();
  P.fog(ctx, W, H, t, 0.22);
  rot(ctx, 'LAS DOS DE LA MAÑANA', 180, { size: 29 });
  P.vignette(ctx, W, H, 0.52);
}

// ===================== 12. salta la verja (37.20 – 40.35)
function saltaLaVerja(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 14 });
  O.pisoPatio(ctx, W, H, 660, { col: '#382f52' });
  ctx.save(); ctx.globalAlpha = 0.40;
  O.liceoFachada(ctx, 360, 660, 0.8, { luz: false });
  ctx.restore();
  const k = ease(clamp(lt / Math.max(d, 0.01), 0, 1));
  // arco del salto: entra por la izquierda y cae dentro del patio
  const x = 190 + 300 * k;
  const y = 900 - Math.sin(Math.PI * k) * 190;
  Q.lineasVelocidad(ctx, x - 130, y - 90, 1.1, t);
  O.yoel(ctx, { x, y, s: 1.28, t, pose: 'run' });
  R.pala(ctx, x + 72, y - 150, 0.85, 1.15);
  // la verja, baja y por delante, con la puntera de los tubos
  O.verjaTubos(ctx, -20, W + 20, 940, { h: 186, col: '#4a4166' });
  P.fog(ctx, W, H, t, 0.2);
  rot(ctx, 'SALTA LA VERJA', 180);
  P.vignette(ctx, W, H, 0.5);
}

// ===================== 13. cava donde más se oye (40.35 – 43.50)
function cavaDondeSeOye(ctx, t, lt, d) {
  noche(ctx, { hor: 540, estrellas: 12 });
  O.pisoPatio(ctx, W, H, 640, { col: '#3a3153' });
  const k = ease(clamp(lt / Math.max(d, 0.01), 0, 1));
  R.hoyoPatio(ctx, 300, 880, 1.0, k);
  R.yoelCavando(ctx, { x: 378, y: 880, s: 1.18, t, pose: 'cava' });
  R.ondasDelSuelo(ctx, 300, 880, t, 0.55);
  P.fog(ctx, W, H, t, 0.18);
  rot(ctx, 'CAVA DONDE MÁS SE OYE', 180, { size: 29 });
  P.vignette(ctx, W, H, 0.48);
}

// ===================== 14. la pala suena a piedra (43.50 – 46.20)
function suenaAPiedra(ctx, t, lt, d) {
  ctx.fillStyle = '#20181f'; ctx.fillRect(0, 0, W, H);
  // dentro del hoyo, muy cerca
  ctx.fillStyle = P.grad(ctx, 0, 300, 0, H, [[0, '#3b2b28'], [1, '#221a21']]);
  ctx.fillRect(0, 300, W, H - 300);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.12, 360, 780);
  R.baldosasRojas(ctx, 360, 880, 1.5, 0.06, { cols: 3, rows: 2, lado: 96 });
  R.pala(ctx, 318, 560, 1.5, 2.72);
  // el golpe
  const g = clamp(1 - Math.abs(lt - 0.75) / 0.35, 0, 1);
  if (g > 0.02) {
    ctx.save(); ctx.globalAlpha = g;
    ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (1.12 + i * 0.16);
      ctx.beginPath();
      ctx.moveTo(300 + Math.cos(a) * 54, 800 + Math.sin(a) * 36);
      ctx.lineTo(300 + Math.cos(a) * 92, 800 + Math.sin(a) * 62);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
  rotAmarillo(ctx, 'SUENA A PIEDRA', 186);
  P.vignette(ctx, W, H, 0.5);
}

// ===================== 15. no es piedra, es un piso (46.20 – 49.25)
function esUnPiso(ctx, t, lt, d) {
  ctx.fillStyle = '#20181f'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = P.grad(ctx, 0, 260, 0, H, [[0, '#3b2b28'], [1, '#221a21']]);
  ctx.fillRect(0, 260, W, H - 260);
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.0, 360, 760);
  R.baldosasRojas(ctx, 360, 780, 1.05, ease(clamp(lt / 1.4, 0, 1)) * 0.5,
    { cols: 3, rows: 3, lado: 92 });
  ctx.restore();
  rot(ctx, 'NO ES PIEDRA', 180);
  if (lt > 1.0) rotAmarillo(ctx, 'ES UN PISO', 262, 34);
  P.vignette(ctx, W, H, 0.46);
}

// ===================== 16. el liceo encima del pueblo viejo (46.20 – 49.25)
function encimaDelPuebloViejo(ctx, t, lt, d) {
  O.cieloNoche(ctx, W, H, { hor: 400, estrellas: 20 });
  R.corteBajoElPatio(ctx, W, H, 410, t, clamp(lt / 1.3, 0, 1));
  P.fog(ctx, W, H, t, 0.14);
  rot(ctx, 'EL LICEO ESTÁ ENCIMA', 180, { size: 29 });
  rotAmarillo(ctx, 'DEL PUEBLO VIEJO', 262, 29);
  P.vignette(ctx, W, H, 0.44);
}

// ===================== 17. el ciclón de 1966 (49.25 – 51.90)
function elCiclon66(ctx, t, lt, d) {
  O.cieloCiclon(ctx, W, H, t);
  O.espiralCiclon(ctx, 360, 520, 1.12, t, 0.95);
  ctx.save(); ctx.globalAlpha = 0.85;
  O.filaCasas(ctx, W, 900, 0.82, { col: '#8a6446' });
  ctx.restore();
  P.rain(ctx, W, H, t, 110);
  P.dateCard(ctx, 360, 850, [{ t: '29 DE SEPTIEMBRE', size: 36 }, { t: 'DE 1966', size: 36, col: '#ffd84d' }], 430);
  rot(ctx, 'HURACÁN INÉS', 180);
  P.vignette(ctx, W, H, 0.4);
}

// ===================== 18. borró el Oviedo de entonces (51.90 – 54.40)
function borroElPueblo(ctx, t, lt, d) {
  O.cieloAmanecer(ctx, W, H);
  P.ground(ctx, W, H, 820, '#5c4a52', '#3e3240');
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 760);
  P.debris(ctx, 330, 820, 1.25, t);
  P.debris(ctx, 180, 812, 1.05, t + 2);
  O.ayuntamiento(ctx, 520, 820, 0.78);
  ctx.restore();
  P.fog(ctx, W, H, t, 0.16);
  rotAmarillo(ctx, 'BORRÓ EL OVIEDO DE ENTONCES', 186, 26);
  P.vignette(ctx, W, H, 0.42);
}

// ===================== 19. no lo levantaron ahí (54.40 – 57.60)
function noLoLevantaronAhi(ctx, t, lt, d) {
  O.cieloDia(ctx, W, H);
  P.ground(ctx, W, H, 900, '#4e3f58', '#382c44');
  R.mudanzaAlOeste(ctx, 360, 640, 1.18, clamp((lt - 0.4) / 1.1, 0, 1));
  rot(ctx, 'NO LO LEVANTARON AHÍ', 180, { size: 29 });
  if (lt > 1.4) rotAmarillo(ctx, 'LO PUSIERON MÁS AL OESTE', 262, 26);
  P.vignette(ctx, W, H, 0.38);
}

// ===================== 20. los pisos quedaron debajo (57.60 – 60.45)
function pisosDebajo(ctx, t, lt, d) {
  O.cieloNoche(ctx, W, H, { hor: 380, estrellas: 16 });
  R.corteBajoElPatio(ctx, W, H, 390, t, 1);
  P.fog(ctx, W, H, t, 0.12);
  rotAmarillo(ctx, 'LOS PISOS QUEDARON DEBAJO', 186, 27);
  P.vignette(ctx, W, H, 0.44);
}

// ===================== 21. baldosas rojas (60.45 – 63.90)
function baldosasLimpias(ctx, t, lt, d) {
  ctx.fillStyle = '#20181f'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = P.grad(ctx, 0, 240, 0, H, [[0, '#3b2b28'], [1, '#221a21']]);
  ctx.fillRect(0, 240, W, H - 240);
  const k = ease(clamp(lt / 2.2, 0, 1));
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 760);
  R.baldosasRojas(ctx, 360, 760, 1.15, k, { cols: 4, rows: 3, lado: 78 });
  // el polvo que va saliendo al frotar
  ctx.save();
  ctx.globalAlpha = 0.5 + Math.sin(lt * 3.4) * 0.2;
  for (let i = 0; i < 7; i++) {
    A.ell(ctx, 250 + i * 42, 620 - (i % 3) * 26, 9, 6, 'rgba(120,96,86,0.85)', 0);
  }
  ctx.restore();
  ctx.restore();
  rotAmarillo(ctx, 'BALDOSAS ROJAS', 186);
  P.vignette(ctx, W, H, 0.44);
}

// ===================== 22. las voces vuelven (63.90 – 66.60)
function lasVocesVuelven(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 12 });
  O.pisoPatio(ctx, W, H, 640, { col: '#372e50' });
  R.hoyoPatio(ctx, 320, 900, 1.0, 1, { monton: true });
  R.yoelCavando(ctx, { x: 400, y: 900, s: 1.15, t, pose: 'limpia', mood: 'scared' });
  Q.coroRezando(ctx, [130, 250, 500, 610], 700, 0.58, t, 0.8, { alpha: 0.55 });
  P.fog(ctx, W, H, t, 0.22);
  rot(ctx, 'LAS VOCES VUELVEN', 180);
  P.vignette(ctx, W, H, 0.5);
}

// ===================== 23. debajo de sus rodillas (66.60 – 69.40)
function debajoDeSusRodillas(ctx, t, lt, d) {
  ctx.fillStyle = '#1b141f'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = P.grad(ctx, 0, 300, 0, H, [[0, '#3b2b28'], [1, '#20181f']]);
  ctx.fillRect(0, 300, W, H - 300);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.10, 360, 820);
  R.baldosasRojas(ctx, 360, 840, 1.1, 0.75, { cols: 3, rows: 2, lado: 96 });
  R.ondasDelSuelo(ctx, 360, 840, t, 1);
  R.ondasDelSuelo(ctx, 360, 900, t + 0.5, 0.8);
  ctx.restore();
  rotAmarillo(ctx, 'SUENAN DEBAJO DE ÉL', 186, 31);
  P.vignette(ctx, W, H, 0.5);
}

// ===================== 24. levanta la cabeza (69.40 – 71.55)
function levantaLaCabeza(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 14 });
  O.pisoPatio(ctx, W, H, 660, { col: '#3a3153' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 300, 700);
  R.hoyoPatio(ctx, 260, 900, 0.95, 1, { monton: false });
  R.yoelCavando(ctx, { x: 330, y: 900, s: 1.2, t, pose: 'limpia', mood: 'scared' });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.2);
  rot(ctx, 'LEVANTA LA CABEZA', 180);
  P.vignette(ctx, W, H, 0.48);
}

// ===================== 25. una mujer descalza (71.55 – 73.80)
function mujerDescalza(ctx, t, lt, d) {
  noche(ctx, { hor: 500, estrellas: 12 });
  O.pisoPatio(ctx, W, H, 680, { col: '#352c4c' });
  ctx.save(); pushIn(ctx, lt, d, 1.04, 1.0, 360, 720);
  R.mercedesEnLaVerja(ctx, 360, 900, 1.25, t, { fiebre: false, mood: 'calm' });
  Q.barrotesDelante(ctx, W, H, { paso: 116, grosor: 19, travesanos: [520, 940] });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.22);
  rotAmarillo(ctx, 'UNA MUJER DESCALZA', 186, 31);
  P.vignette(ctx, W, H, 0.5);
}

// ===================== 26. es Mercedes (73.80 – 76.40)
function esMercedes(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 10 });
  O.pisoPatio(ctx, W, H, 700, { col: '#382f52' });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.09, 360, 700);
  R.mercedesEnLaVerja(ctx, 360, 880, 1.4, t, { fiebre: true, mood: 'worry' });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.16);
  rot(ctx, 'ES MERCEDES', 180);
  rotAmarillo(ctx, 'CON LA FIEBRE ENCIMA', 262, 28);
  P.vignette(ctx, W, H, 0.46);
}

// ===================== 27. esa casa era de nosotros (76.40 – 79.85)
function eraDeNosotros(ctx, t, lt, d) {
  noche(ctx, { hor: 540, estrellas: 12 });
  O.pisoPatio(ctx, W, H, 720, { col: '#352c4c' });
  ctx.save(); ctx.globalAlpha = 0.95;
  R.mercedesEnLaVerja(ctx, 200, 880, 1.02, t, { fiebre: false, mood: 'worry' });
  ctx.restore();
  R.hoyoPatio(ctx, 520, 900, 0.78, 1, { monton: false });
  const k = ease(clamp((lt - 0.5) / 0.8, 0, 1));
  if (k > 0.02) {
    ctx.save(); ctx.globalAlpha = k;
    K.bocadillo(ctx, 400, 520, 540, ['«Esa casa', 'era de nosotros»'], { size: 36, px: 250 });
    ctx.restore();
  }
  P.fog(ctx, W, H, t, 0.18);
  P.vignette(ctx, W, H, 0.46);
}

// ===================== 28. ahí dormía su mamá (79.85 – 83.10)
function ahiDormiaSuMama(ctx, t, lt, d) {
  ctx.fillStyle = '#1b141f'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = P.grad(ctx, 0, 280, 0, H, [[0, '#3b2b28'], [1, '#20181f']]);
  ctx.fillRect(0, 280, W, H - 280);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 780);
  R.baldosasRojas(ctx, 360, 800, 1.1, 1, { cols: 3, rows: 3, lado: 88 });
  // el recuadro del cuarto, marcado sobre el piso
  const k = ease(clamp((lt - 0.6) / 1.0, 0, 1));
  if (k > 0.02) {
    ctx.save(); ctx.globalAlpha = k;
    ctx.setLineDash([14, 11]); ctx.lineWidth = 6; ctx.strokeStyle = '#ffd84d';
    ctx.strokeRect(232, 672, 256, 256);
    ctx.restore();
  }
  ctx.restore();
  rot(ctx, 'AHÍ DORMÍA SU MAMÁ', 180, { size: 29 });
  if (lt > 1.4) rotAmarillo(ctx, 'LA NOCHE DEL CICLÓN', 262, 28);
  P.vignette(ctx, W, H, 0.46);
}

// ===================== 29. ¿qué hace Yoel? (83.10 – 84.70)
function queHaceYoel(ctx, t, lt, d) {
  noche(ctx, { hor: 520, estrellas: 14 });
  O.pisoPatio(ctx, W, H, 700);
  ctx.fillStyle = 'rgba(14,8,28,0.62)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.85;
  R.yoelCavando(ctx, { x: 300, y: 880, s: 1.1, t, pose: 'limpia', mood: 'scared' });
  R.mercedesEnLaVerja(ctx, 560, 880, 0.9, t, { fiebre: false, mood: 'worry' });
  ctx.restore();
  P.labelChip(ctx, '¿QUÉ HACE YOEL?', 360, 420, {
    size: 44, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });
  P.vignette(ctx, W, H, 0.44);
}

// ===================== 30. opción A (84.70 – 88.70)
function opcionA(ctx, t, lt, d) {
  noche(ctx, { hor: 540, estrellas: 12 });
  O.pisoPatio(ctx, W, H, 660, { col: '#3a3153' });
  R.hoyoPatio(ctx, 320, 860, 1.0, 1);
  R.yoelCavando(ctx, { x: 400, y: 860, s: 1.12, t, pose: 'cava' });
  K.tarjetaOpcion(ctx, 360, 1090, 650, 'A', 'Yoel sigue cavando en el cuarto',
    { badge: '#d4493f', size: 26 });
  K.tarjetaOpcion(ctx, 360, 1205, 650, 'B', 'Yoel mete a Mercedes al patio',
    { badge: '#32406b', size: 26, bg: 'rgba(18,11,36,0.80)', fg: 'rgba(225,218,245,0.55)' });
  P.fog(ctx, W, H, t, 0.18);
  P.vignette(ctx, W, H, 0.46);
}

// ===================== 31. opción B (88.70 – 91.90)
function opcionB(ctx, t, lt, d) {
  noche(ctx, { hor: 540, estrellas: 12 });
  O.pisoPatio(ctx, W, H, 680, { col: '#382f52' });
  R.mercedesEnLaVerja(ctx, 250, 860, 1.05, t, { fiebre: true, mood: 'worry' });
  ctx.save(); ctx.globalAlpha = 0.95;
  O.yoel(ctx, { x: 470, y: 860, s: 1.1, t, pose: 'point', flip: true });
  ctx.restore();
  K.tarjetaOpcion(ctx, 360, 1090, 650, 'A', 'Yoel sigue cavando en el cuarto',
    { badge: '#6b3a3a', size: 26, bg: 'rgba(18,11,36,0.80)', fg: 'rgba(225,218,245,0.55)' });
  K.tarjetaOpcion(ctx, 360, 1205, 650, 'B', 'Yoel mete a Mercedes al patio',
    { badge: '#2d58a8', size: 26 });
  P.fog(ctx, W, H, t, 0.18);
  P.vignette(ctx, W, H, 0.46);
}

// ===================== 32. llamadas (91.90 – fin)
function filaLlamada(ctx, cx, y, w, icono, titulo, sub, k) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = k;
  ctx.translate(0, (1 - k) * 18);
  ctx.beginPath(); A.rr(ctx, cx - w / 2, y - 48, w, 96, 22);
  A.fs(ctx, 'rgba(32,20,58,0.94)', 5);
  ctx.beginPath(); A.ell(ctx, cx - w / 2 + 62, y, 34, 34, '#ffd84d', 5);
  ctx.fillStyle = '#1c1030'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 34px Poppins';
  ctx.fillText(icono === 'bocadillo' ? '💬' : icono === 'flecha' ? '➤' : '+',
    cx - w / 2 + 62, y + 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff'; ctx.font = '700 30px Poppins';
  ctx.fillText(titulo, cx - w / 2 + 112, y - 16);
  ctx.fillStyle = 'rgba(226,216,255,0.92)'; ctx.font = '700 23px Poppins';
  ctx.fillText(sub, cx - w / 2 + 112, y + 20);
  ctx.restore();
}

function llamadas(ctx, t, lt, d) {
  noche(ctx, { hor: 500, estrellas: 16 });
  O.pisoPatio(ctx, W, H, 660);
  ctx.save(); ctx.globalAlpha = 0.45;
  O.liceoFachada(ctx, 360, 660, 0.9, { luz: false });
  ctx.restore();
  R.hoyoPatio(ctx, 360, 820, 0.85, 1, { monton: true });
  ctx.fillStyle = 'rgba(14,8,28,0.80)'; ctx.fillRect(0, 0, W, H);

  P.labelChip(ctx, 'EL ESPÍRITU DE OVIEDO · PARTE 3', 360, 160, {
    size: 26, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030',
  });

  filaLlamada(ctx, 360, 300, 620, 'bocadillo', 'COMENTA A o B',
    'tu voto decide lo que pasa mañana', ease(clamp((lt - 0.2) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 430, 620, 'flecha', 'MÁNDASELO',
    'al que se crió con estos cuentos', ease(clamp((lt - 1.4) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 560, 620, 'mas', 'SÍGUEME',
    'para más leyendas', ease(clamp((lt - 2.6) / 0.5, 0, 1)));

  K.tarjetaOpcion(ctx, 360, 1090, 650, 'A', 'Yoel sigue cavando en el cuarto',
    { badge: '#d4493f', size: 26 });
  K.tarjetaOpcion(ctx, 360, 1205, 650, 'B', 'Yoel mete a Mercedes al patio',
    { badge: '#2d58a8', size: 26 });
  P.vignette(ctx, W, H, 0.42);
}

const SHOTS = [
  { a:  0.00, b:  3.58, f: sueloDelPatio,        chip: null },
  { a:  3.58, b:  5.60, f: nadieLoHaCavado,      chip: null },
  { a:  5.60, b:  8.55, f: preguntaUno,          chip: null },
  { a:  8.55, b: 11.45, f: preguntaDos,          chip: null },
  { a: 11.45, b: 14.45, f: quienEsYoel,          chip: 'LEYENDA' },
  { a: 14.45, b: 17.90, f: dondeQuedaOviedo,     chip: 'DATO REAL' },
  { a: 17.90, b: 21.80, f: ganoLaB,              chip: null },
  { a: 21.80, b: 26.80, f: lasSieteEnElPatio,    chip: 'LEYENDA' },
  { a: 26.80, b: 31.50, f: laRegla,              chip: 'LEYENDA' },
  { a: 31.50, b: 34.25, f: mercedesConFiebre,    chip: null },
  { a: 34.25, b: 37.20, f: saleConLaPala,        chip: null },
  { a: 37.20, b: 39.10, f: saltaLaVerja,         chip: null },
  { a: 39.10, b: 41.90, f: cavaDondeSeOye,       chip: null },
  { a: 41.90, b: 43.60, f: suenaAPiedra,         chip: null },
  { a: 43.60, b: 46.20, f: esUnPiso,             chip: null },
  { a: 46.20, b: 49.30, f: encimaDelPuebloViejo, chip: 'DATO REAL' },
  { a: 49.30, b: 52.00, f: elCiclon66,           chip: 'DATO REAL' },
  { a: 52.00, b: 54.40, f: borroElPueblo,        chip: 'DATO REAL' },
  { a: 54.40, b: 57.60, f: noLoLevantaronAhi,    chip: 'DATO REAL' },
  { a: 57.60, b: 60.50, f: pisosDebajo,          chip: 'DATO REAL' },
  { a: 60.50, b: 63.95, f: baldosasLimpias,      chip: null },
  { a: 63.95, b: 66.70, f: lasVocesVuelven,      chip: null },
  { a: 66.70, b: 69.50, f: debajoDeSusRodillas,  chip: null },
  { a: 69.50, b: 71.60, f: levantaLaCabeza,      chip: null },
  { a: 71.60, b: 73.90, f: mujerDescalza,        chip: null },
  { a: 73.90, b: 76.50, f: esMercedes,           chip: null },
  { a: 76.50, b: 79.90, f: eraDeNosotros,        chip: null },
  { a: 79.90, b: 83.20, f: ahiDormiaSuMama,      chip: null },
  { a: 83.20, b: 84.80, f: queHaceYoel,          chip: null },
  { a: 84.80, b: 88.80, f: opcionA,              chip: null },
  { a: 88.80, b: 92.00, f: opcionB,              chip: null },
  { a: 92.00, b: 199.0, f: llamadas,             chip: null },
];

module.exports = { SHOTS, W, H };
