'use strict';
// La Novia de Las Damas — Parte 4 (final). Planos propios de esta parte.
const A = require('./art.js');
const P = require('./props.js');
const Q = require('./props_colonial.js');
const { C, person } = A;

const W = 720, H = 1280, G = 793;   // G = linea de suelo (62% de la altura)
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function pushIn(ctx, lt, dur, from, to, cx, cy) {
  const k = from + (to - from) * ease(lt / Math.max(dur, 0.01));
  ctx.translate(cx == null ? W / 2 : cx, cy == null ? H * 0.42 : cy);
  ctx.scale(k, k);
  ctx.translate(-(cx == null ? W / 2 : cx), -(cy == null ? H * 0.42 : cy));
}

// nave del Panteon: boveda, lapidas de pared, suelo
function nave(ctx, t, opt = {}) {
  Q.nocheInterior(ctx, W, H);
  Q.boveda(ctx, W, 430);
  Q.columna(ctx, 48, 150, G, 70);
  Q.columna(ctx, 672, 150, G, 70);
  const lam = opt.lam == null ? 1 : opt.lam;
  Q.lampara(ctx, W / 2, 120, 1.0, t, lam);
  Q.sueloRejilla(ctx, W, H, G, t);
  if (opt.lapidas !== false) {
    const ys = opt.lapY || 470;
    Q.lapida(ctx, 180, ys, 150, 190);
    Q.lapida(ctx, 360, ys, 150, 190);
    Q.lapida(ctx, 540, ys, 150, 190);
  }
}

// ----------------------------------------------------------- 1. gancho
function gancho(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  Q.boveda(ctx, W, 440);
  Q.lampara(ctx, W / 2, 110, 1.0, t, 0.55);
  Q.sueloRejilla(ctx, W, H, G, t);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 360, 560);
  Q.novia(ctx, { x: 420, y: G - 10, s: 1.15, t });
  // el dueno, de espaldas, mas cerca de camara
  ctx.save();
  Q.dueno(ctx, { x: 196, y: G + 46, s: 1.18, mood: 'fear', t });
  ctx.restore();
  ctx.restore();
  P.fog(ctx, W, H, t, 0.13);
  P.vignette(ctx, W, H, 0.5);
}

// ----------------------------------------------------- 2. la puerta cierra
function puertaCierra(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  Q.boveda(ctx, W, 400);
  Q.sueloRejilla(ctx, W, H, G, t);
  const k = 1 - ease(clamp(lt / 0.75, 0, 1));           // 1 -> 0 abierta a cerrada
  ctx.save(); pushIn(ctx, lt, d, 1.12, 1.0, 360, 620);
  Q.columna(ctx, 118, 230, G, 62);
  Q.columna(ctx, 602, 230, G, 62);
  Q.puertaDoble(ctx, 360, G, 300, 400, k * 0.9);
  Q.hazLuz(ctx, 360, G - 400, G, 260, k * 0.9);
  Q.dueno(ctx, { x: 360, y: G + 110, s: 0.95, mood: 'shock', t });
  ctx.restore();
  P.labelChip(ctx, 'SE CIERRA', 360, 300, { size: 34, bg: 'rgba(192,52,44,0.95)' });
  P.fog(ctx, W, H, t, 0.12);
  P.vignette(ctx, W, H, 0.5);
}

// --------------------------------------------- 3. la regla de los viejos
function reglaViejos(ctx, t, lt, d) {
  nave(ctx, t, { lam: 0.5, lapY: 440 });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 540);
  Q.dueno(ctx, { x: 360, y: G + 30, s: 1.05, mood: 'fear', t });
  ctx.restore();
  P.labelChip(ctx, 'TRADICIÓN ORAL', 360, 250, { size: 30, bg: 'rgba(40,26,74,0.95)', border: 'rgba(255,216,77,0.7)' });
  P.labelChip(ctx, 'lo que cuentan los viejos de la Zona', 360, 306, { size: 23, bg: 'rgba(28,16,48,0.85)' });
  P.fog(ctx, W, H, t, 0.14);
  P.vignette(ctx, W, H, 0.5);
}

// ------------------------------------------- 4. lo dejan mirando (ojos)
function lodejanMirando(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  Q.boveda(ctx, W, 420);
  Q.sueloRejilla(ctx, W, H, G, t);
  ctx.save(); pushIn(ctx, lt, d, 1.02, 1.16, 360, 520);
  // pared de lapidas con ojos que se abren
  const rows = [[100, 0.0], [270, 0.25], [440, 0.5]];
  for (const [yy, delay] of rows) {
    for (let i = 0; i < 3; i++) {
      const x = 170 + i * 190;
      Q.lapida(ctx, x, yy + 310, 150, 170);
      const k = ease(clamp((lt - delay - i * 0.12) / 0.45, 0, 1));
      if (k > 0.05) {
        for (const sgn of [-1, 1]) {
          A.ell(ctx, x + sgn * 22, yy + 330, 13 * k, 14 * k, '#fdf6d8', 3);
          A.ell(ctx, x + sgn * 22, yy + 330, 6 * k, 7 * k, A.OUT, 0);
        }
      }
    }
  }
  ctx.restore();
  P.labelChip(ctx, 'LO DEJAN MIRANDO', 360, 240, { size: 33, bg: 'rgba(192,52,44,0.95)' });
  P.fog(ctx, W, H, t, 0.16);
  P.vignette(ctx, W, H, 0.55);
}

// ----------------------------------------------------- 5. quien es el
function presentaDueno(ctx, t, lt, d) {
  Q.nocheCalle(ctx, W, H);
  Q.casaColonial(ctx, 110, G, 1.0, { h: 330 });
  Q.restaurante(ctx, 400, G, 1.05, 0.55);
  Q.casaColonial(ctx, 672, G, 1.0, { h: 300, col: '#342863' });
  Q.farol(ctx, 206, 470, 1.2, t, 1);
  Q.adoquines(ctx, W, H, G);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 640);
  Q.dueno(ctx, { x: 360, y: G + 60, s: 1.22, mood: 'calm', t });
  ctx.restore();
  P.labelChip(ctx, 'EL DUEÑO DEL RESTAURANTE', 360, 250, { size: 29, bg: 'rgba(40,26,74,0.95)', border: 'rgba(255,216,77,0.7)' });
  P.labelChip(ctx, 'Zona Colonial, Santo Domingo', 360, 306, { size: 23 });
  P.fog(ctx, W, H, t, 0.1);
  P.vignette(ctx, W, H, 0.45);
}

// ------------------------------------------- 6. la calle Las Damas
function calleLasDamas(ctx, t, lt, d) {
  Q.nocheCalle(ctx, W, H);
  const scroll = ease(lt / d) * 70;
  ctx.save(); ctx.translate(-scroll, 0);
  Q.casaColonial(ctx, 60, G, 0.95, { h: 360 });
  Q.casaColonial(ctx, 250, G, 0.9, { h: 310, col: '#33275e' });
  Q.casaColonial(ctx, 560, G, 0.95, { h: 345, col: '#392c69' });
  Q.casaColonial(ctx, 760, G, 0.9, { h: 300 });
  Q.farol(ctx, 150, 500, 1.1, t, 1);
  Q.farol(ctx, 658, 520, 1.0, t, 0.9);
  ctx.restore();
  Q.adoquines(ctx, W, H, G);
  Q.novia(ctx, { x: 430, y: G + 20, s: 1.0, back: true, t });
  Q.dueno(ctx, { x: 236, y: G + 74, s: 1.12, mood: 'fear', t });
  P.labelChip(ctx, 'CALLE LAS DAMAS', 360, 250, { size: 31, bg: 'rgba(40,26,74,0.95)', border: 'rgba(255,216,77,0.7)' });
  P.labelChip(ctx, 'primera calle pavimentada de América, 1502', 360, 306, { size: 21 });
  P.fog(ctx, W, H, t, 0.16);
  P.vignette(ctx, W, H, 0.48);
}

// --------------------------------------- 7. la fachada del Panteon
function fachadaNoche(ctx, t, lt, d) {
  Q.nocheCalle(ctx, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 600);
  Q.fachadaPanteon(ctx, 360, G - 10, 1.22, { open: 0.25 });
  Q.hazLuz(ctx, 360, G - 220, G - 10, 130, 0.5);
  Q.novia(ctx, { x: 360, y: G + 92, s: 0.72, back: true, t });
  ctx.restore();
  Q.adoquines(ctx, W, H, G + 60);
  P.labelChip(ctx, 'PANTEÓN NACIONAL', 360, 250, { size: 31, bg: 'rgba(40,26,74,0.95)', border: 'rgba(255,216,77,0.7)' });
  P.labelChip(ctx, 'ahí descansan los héroes dominicanos', 360, 306, { size: 22 });
  P.fog(ctx, W, H, t, 0.14);
  P.vignette(ctx, W, H, 0.5);
}

// ------------------------------------------------ 8. gano la B
function ganoLaB(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  Q.boveda(ctx, W, 430);
  Q.sueloRejilla(ctx, W, H, G, t);
  Q.dueno(ctx, { x: 200, y: G + 30, s: 0.92, mood: 'fear', t });
  Q.novia(ctx, { x: 520, y: G + 10, s: 0.9, t });
  const k = ease(clamp((lt - 0.25) / 0.5, 0, 1));
  ctx.save();
  ctx.globalAlpha = k;
  P.labelChip(ctx, 'LO QUE SE VOTÓ', 360, 214, { size: 28, bg: 'rgba(28,16,48,0.9)' });
  Q.tarjetaOpcion(ctx, 360, 300 + (1 - k) * 18, 560, 'A', 'Que vino a acompañarla',
    { bg: 'rgba(22,14,44,0.55)', badge: '#4a4466', fg: 'rgba(255,255,255,0.45)', size: 26 });
  Q.tarjetaOpcion(ctx, 360, 404 + (1 - k) * 18, 560, 'B', 'Que solo vino a mirar',
    { bg: 'rgba(22,14,44,0.96)', badge: '#d4493f', size: 26 });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.1);
  P.vignette(ctx, W, H, 0.5);
}

// ------------------------------------------- 9. la llama del techo baja
function llamaBaja(ctx, t, lt, d) {
  const k = 1 - ease(clamp(lt / Math.max(d - 0.2, 0.3), 0, 1)) * 0.92;
  Q.nocheInterior(ctx, W, H);
  Q.boveda(ctx, W, 380);
  ctx.save(); pushIn(ctx, lt, d, 1.14, 1.0, 360, 330);
  Q.lampara(ctx, W / 2, 60, 1.5, t, k);
  ctx.restore();
  Q.sueloRejilla(ctx, W, H, G, t);
  Q.dueno(ctx, { x: 360, y: G + 40, s: 0.86, mood: 'shock', t });
  P.labelChip(ctx, 'LA LUZ SE VA', 360, 250, { size: 32, bg: 'rgba(192,52,44,0.95)' });
  P.fog(ctx, W, H, t, 0.18);
  P.vignette(ctx, W, H, 0.6);
}

// ----------------------------------------- 10. empuja la puerta y no abre
function empujaPuerta(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  Q.boveda(ctx, W, 400);
  Q.sueloRejilla(ctx, W, H, G, t);
  const shake = Math.sin(lt * 26) * 3 * Math.max(0, 1 - lt / Math.max(d, 0.5));
  ctx.save();
  ctx.translate(shake, 0);
  pushIn(ctx, lt, d, 1.0, 1.1, 360, 600);
  Q.columna(ctx, 112, 220, G, 60);
  Q.columna(ctx, 608, 220, G, 60);
  Q.puertaDoble(ctx, 360, G, 300, 400, 0);
  Q.dueno(ctx, { x: 360, y: G + 112, s: 0.98, mood: 'fear', pose: 'up', t });
  ctx.restore();
  P.labelChip(ctx, 'NO ABRE', 360, 268, { size: 36, bg: 'rgba(192,52,44,0.95)' });
  P.fog(ctx, W, H, t, 0.15);
  P.vignette(ctx, W, H, 0.55);
}

// --------------------------------------------- 11. ella senala una lapida
function senalaLapida(ctx, t, lt, d) {
  nave(ctx, t, { lam: 0.18, lapidas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.08, 420, 540);
  Q.lapida(ctx, 188, 500, 164, 210);
  Q.lapida(ctx, 560, 500, 164, 210, { glow: lt > 0.8 });
  Q.novia(ctx, { x: 372, y: G + 20, s: 1.0, t });
  Q.dueno(ctx, { x: 148, y: G + 40, s: 0.88, mood: 'fear', t });
  ctx.restore();
  P.labelChip(ctx, 'ELLA SEÑALA UNA LÁPIDA', 360, 250, { size: 29, bg: 'rgba(40,26,74,0.95)' });
  P.fog(ctx, W, H, t, 0.16);
  P.vignette(ctx, W, H, 0.55);
}

// ------------------------------------------------ 12. el nombre
function elNombre(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.1, 1.0, 360, 470);
  Q.lapida(ctx, 360, 470, 540, 360, {
    name: 'MARÍA\nTRINIDAD\nSÁNCHEZ', size: 46, glow: true, inner: '#60507f',
  });
  ctx.restore();
  P.fog(ctx, W, H, t, 0.12);
  P.vignette(ctx, W, H, 0.55);
}

// ------------------------------------- 13. esa mujer existio (documentado)
function esaMujerExistio(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 470);
  Q.retrato(ctx, 260, 460, 1.18);
  // el sobrino, mas pequeno, unido por una linea
  Q.retrato(ctx, 560, 560, 0.72, { cloth: '#3f4a6b', skin: C.skin[1] });
  ctx.strokeStyle = 'rgba(255,216,77,0.75)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(378, 500); ctx.lineTo(470, 540); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  P.labelChip(ctx, 'HECHO DOCUMENTADO', 360, 210, { size: 28, bg: 'rgba(46,96,62,0.95)', border: 'rgba(160,230,180,0.7)' });
  P.labelChip(ctx, 'su sobrino: Francisco del Rosario Sánchez', 360, 700, { size: 22 });
  P.labelChip(ctx, 'fundador del país', 360, 752, { size: 22, bg: 'rgba(28,16,48,0.8)' });
  P.vignette(ctx, W, H, 0.5);
}

// ------------------------------------------------- 14. 1845
function anio1845(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.12, 1.0, 360, 430);
  P.bigNumber(ctx, '1845', 360, 360, 170, '#ffd84d');
  P.dateCard(ctx, 360, 582, [
    { t: 'LA FUSILARON', size: 42 },
    { t: 'por no delatar', size: 34, col: '#e7dcff' },
    { t: 'a sus compañeros', size: 34, col: '#e7dcff' },
  ], 520);
  ctx.restore();
  P.labelChip(ctx, 'HECHO DOCUMENTADO', 360, 206, { size: 28, bg: 'rgba(46,96,62,0.95)', border: 'rgba(160,230,180,0.7)' });
  P.vignette(ctx, W, H, 0.5);
}

// --------------------------------------------- 15. le ofrecieron la vida
function dijoQueNo(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  Q.boveda(ctx, W, 440);
  Q.sueloRejilla(ctx, W, H, G, t);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.07, 360, 470);
  Q.retrato(ctx, 360, 440, 1.25);
  ctx.restore();
  const k = ease(clamp((lt - (d - 1.5)) / 0.5, 0, 1));
  P.labelChip(ctx, 'le ofrecieron la vida por los nombres', 360, 700, { size: 23 });
  if (k > 0.03) {
    ctx.save(); ctx.globalAlpha = k;
    P.labelChip(ctx, 'DIJO QUE NO', 360, 772, { size: 38, bg: 'rgba(192,52,44,0.96)' });
    ctx.restore();
  }
  P.fog(ctx, W, H, t, 0.08);
  P.vignette(ctx, W, H, 0.5);
}

// --------------------------------------- 16. enterrada junto a Santana
function dosLapidas(ctx, t, lt, d) {
  nave(ctx, t, { lam: 0.3, lapidas: false });
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 480);
  Q.lapida(ctx, 190, 470, 218, 280, { name: 'MARÍA\nTRINIDAD\nSÁNCHEZ', size: 24, glow: true });
  Q.lapida(ctx, 512, 470, 218, 280, { name: 'PEDRO\nSANTANA', size: 26 });
  ctx.strokeStyle = 'rgba(255,216,77,0.8)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(306, 632); ctx.lineTo(398, 632); ctx.stroke();
  for (const [x, s] of [[306, 1], [398, -1]]) {
    ctx.beginPath(); ctx.moveTo(x, 632); ctx.lineTo(x + s * 12, 624); ctx.lineTo(x + s * 12, 640); ctx.closePath();
    A.fs(ctx, 'rgba(255,216,77,0.8)', 0);
  }
  ctx.restore();
  P.labelChip(ctx, 'A POCOS METROS', 360, 240, { size: 31, bg: 'rgba(40,26,74,0.95)', border: 'rgba(255,216,77,0.7)' });
  P.labelChip(ctx, 'el que mandó fusilarla', 360, 700, { size: 24 });
  P.fog(ctx, W, H, t, 0.12);
  P.vignette(ctx, W, H, 0.55);
}

// -------------------------------------------------- 17. nombrame
function nombrame(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  Q.boveda(ctx, W, 460);
  Q.sueloRejilla(ctx, W, H, G, t);
  ctx.save(); pushIn(ctx, lt, d, 1.05, 1.32, 360, 470);
  Q.novia(ctx, { x: 360, y: G + 40, s: 1.3, t });
  ctx.restore();
  const k = ease(clamp((lt - (d - 1.6)) / 0.45, 0, 1));
  if (k > 0.03) {
    ctx.save(); ctx.globalAlpha = k;
    P.labelChip(ctx, 'NÓMBRAME', 360, 240, { size: 40, bg: 'rgba(192,52,44,0.96)' });
    ctx.restore();
  }
  P.fog(ctx, W, H, t, 0.2);
  P.vignette(ctx, W, H, 0.6);
}

// ------------------------------------------ 18. lee el nombre, se abre
function sePuertaAbre(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  Q.boveda(ctx, W, 400);
  Q.sueloRejilla(ctx, W, H, G, t);
  const k = ease(clamp((lt - d * 0.42) / Math.max(d * 0.45, 0.4), 0, 1));
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 600);
  Q.columna(ctx, 112, 220, G, 60);
  Q.columna(ctx, 608, 220, G, 60);
  Q.puertaDoble(ctx, 360, G, 300, 400, k);
  Q.hazLuz(ctx, 360, G - 400, G, 270, k);
  Q.dueno(ctx, { x: 360, y: G + 112, s: 0.98, mood: 'calm', t });
  ctx.restore();
  P.labelChip(ctx, 'DICE EL NOMBRE EN VOZ ALTA', 360, 250, { size: 27, bg: 'rgba(40,26,74,0.95)' });
  P.fog(ctx, W, H, t, 0.1);
  P.vignette(ctx, W, H, 0.45);
}

// ---------------------------------------- 19. leyenda frente a documentado
function leyendaVsDato(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.04, 360, 470);
  // izquierda: la novia, sin papeles
  Q.novia(ctx, { x: 182, y: 640, s: 0.62, back: true, t });
  // derecha: el retrato documentado
  Q.retrato(ctx, 538, 480, 0.78);
  ctx.strokeStyle = 'rgba(160,140,220,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(360, 300); ctx.lineTo(360, 700); ctx.stroke();
  ctx.restore();
  P.labelChip(ctx, 'LEYENDA', 182, 250, { size: 26, bg: 'rgba(28,16,48,0.9)' });
  P.labelChip(ctx, 'sin papeles', 182, 716, { size: 21 });
  P.labelChip(ctx, 'DOCUMENTADO', 538, 250, { size: 26, bg: 'rgba(46,96,62,0.95)', border: 'rgba(160,230,180,0.7)' });
  P.labelChip(ctx, 'sí los hay', 538, 716, { size: 21 });
  P.vignette(ctx, W, H, 0.5);
}

// ----------------------------------------- 20. la provincia lleva su nombre
function laProvincia(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 360, 450);
  P.hispaniola(ctx, 360, 460, 1.42, { col: '#49926b' });
  P.pin(ctx, 458, 418, 1.6, t, '#ffd84d');
  P.labelChip(ctx, 'Nagua', 540, 376, { size: 22, bg: 'rgba(255,216,77,0.95)', fg: '#2a1f14' });
  ctx.restore();
  P.labelChip(ctx, 'PROVINCIA MARÍA TRINIDAD SÁNCHEZ', 360, 230, { size: 24, bg: 'rgba(46,96,62,0.95)', border: 'rgba(160,230,180,0.7)' });
  P.labelChip(ctx, 'capital: Nagua, costa norte', 360, 650, { size: 23 });
  P.vignette(ctx, W, H, 0.48);
}

// -------------------------------------------- 21. antes se llamaba
function cambioDeNombre(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  const k = ease(clamp((lt - 0.6) / 0.6, 0, 1));
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 450);
  P.dateCard(ctx, 360, 356, [
    { t: 'ANTES', size: 34, col: '#c6bbe6' },
    { t: 'Julia Molina', size: 44 },
    { t: 'madre del dictador Trujillo', size: 26, col: '#e7dcff' },
  ], 560);
  ctx.save(); ctx.globalAlpha = k;
  P.dateCard(ctx, 360, 630, [
    { t: 'HOY', size: 34, col: '#ffd84d' },
    { t: 'María Trinidad Sánchez', size: 36 },
  ], 560);
  ctx.restore();
  // flecha
  ctx.strokeStyle = 'rgba(255,216,77,0.85)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(360, 474); ctx.lineTo(360, 524); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(346, 510); ctx.lineTo(360, 528); ctx.lineTo(374, 510); ctx.stroke();
  ctx.restore();
  P.vignette(ctx, W, H, 0.48);
}

// ------------------------------------------------- 22. el Panteon de dia
function panteonDeDia(ctx, t, lt, d) {
  Q.diaCalido(ctx, W, H);
  P.cloud(ctx, 140, 300, 0.9, 'rgba(255,255,255,0.85)');
  P.cloud(ctx, 580, 372, 0.7, 'rgba(255,255,255,0.75)');
  // plaza empedrada, debajo de todo
  ctx.beginPath(); ctx.rect(0, G + 34, W, H - G - 34); A.fs(ctx, '#c3b393', 0);
  ctx.strokeStyle = 'rgba(120,102,74,0.38)'; ctx.lineWidth = 3;
  for (let i = 1; i < 7; i++) {
    const yy = G + 34 + Math.pow(i / 7, 1.7) * (H - G - 34);
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
  }
  ctx.save(); pushIn(ctx, lt, d, 1.06, 1.0, 360, 620);
  Q.fachadaPanteon(ctx, 360, G - 40, 1.24, {
    open: 1, col: '#8d7fb8', ped: '#9a8cc4', colCol: '#a294cd',
  });
  Q.hazLuz(ctx, 360, G - 250, G - 40, 130, 0.35);
  // visitantes, delante de los escalones
  person(ctx, { x: 176, y: G + 86, s: 0.66, skin: C.skin[1], shirt: '#d9604f', pants: '#3c4f73', mood: 'happy', t });
  person(ctx, { x: 548, y: G + 98, s: 0.7, skin: C.skin[2], shirt: '#edd98f', pants: '#45628c', mood: 'calm', hairStyle: 'curly', t });
  Q.llama(ctx, 634, G + 56, 0.9, t, 1);
  ctx.restore();
  P.labelChip(ctx, 'ABRE GRATIS TODOS LOS DÍAS', 360, 214, { size: 27, bg: 'rgba(46,96,62,0.95)', border: 'rgba(160,230,180,0.7)' });
  P.vignette(ctx, W, H, 0.35);
}


// ------------------------------- A. las tres de la madrugada, bajando la verja
function verjaTresMadrugada(ctx, t, lt, d) {
  Q.nocheCalle(ctx, W, H);
  Q.casaColonial(ctx, 96, G, 0.95, { h: 340 });
  Q.restaurante(ctx, 392, G, 1.05, clamp(0.3 + lt / Math.max(d, 1) * 0.55, 0, 0.9));
  Q.casaColonial(ctx, 676, G, 0.95, { h: 300, col: '#342863' });
  Q.farol(ctx, 196, 470, 1.15, t, 1);
  Q.adoquines(ctx, W, H, G);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 640);
  Q.dueno(ctx, { x: 392, y: G + 54, s: 1.08, mood: 'calm', pose: 'up', t });
  ctx.restore();
  Q.reloj(ctx, 606, 318, 1.0, 3, 0);
  P.labelChip(ctx, 'LAS TRES DE LA MAÑANA', 300, 318, { size: 26, bg: 'rgba(28,16,48,0.92)' });
  P.labelChip(ctx, 'CALLE LAS DAMAS', 360, 222, { size: 29, bg: 'rgba(40,26,74,0.95)', border: 'rgba(255,216,77,0.7)' });
  P.fog(ctx, W, H, t, 0.14);
  P.vignette(ctx, W, H, 0.5);
}

// ------------------------------------------- B. la ve de espaldas en la calle
function laVeDeEspaldas(ctx, t, lt, d) {
  Q.nocheCalle(ctx, W, H);
  Q.casaColonial(ctx, 70, G, 0.92, { h: 350 });
  Q.casaColonial(ctx, 290, G, 0.88, { h: 300, col: '#33275e' });
  Q.casaColonial(ctx, 640, G, 0.95, { h: 340, col: '#392c69' });
  Q.farol(ctx, 172, 486, 1.1, t, 1);
  Q.adoquines(ctx, W, H, G);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.1, 430, 600);
  Q.novia(ctx, { x: 448, y: G + 6, s: 1.05, back: true, t });
  Q.dueno(ctx, { x: 206, y: G + 70, s: 1.1, mood: 'shock', t });
  ctx.restore();
  P.labelChip(ctx, 'DE ESPALDAS, CON TRAJE DE NOVIA', 360, 232, { size: 25, bg: 'rgba(28,16,48,0.92)' });
  P.fog(ctx, W, H, t, 0.17);
  P.vignette(ctx, W, H, 0.52);
}

// ------------------------------------------------- C. la sigue calle abajo
function laSigue(ctx, t, lt, d) {
  Q.nocheCalle(ctx, W, H);
  const scroll = ease(lt / Math.max(d, 1)) * 120;
  ctx.save(); ctx.translate(-scroll, 0);
  Q.casaColonial(ctx, 40, G, 0.9, { h: 320 });
  Q.casaColonial(ctx, 240, G, 0.86, { h: 290, col: '#33275e' });
  Q.casaColonial(ctx, 500, G, 0.9, { h: 330, col: '#392c69' });
  Q.casaColonial(ctx, 740, G, 0.86, { h: 300 });
  Q.farol(ctx, 140, 496, 1.05, t, 1);
  Q.farol(ctx, 620, 510, 1.0, t, 0.9);
  ctx.restore();
  Q.adoquines(ctx, W, H, G);
  Q.novia(ctx, { x: 452, y: G + 14, s: 0.88, back: true, t });
  Q.dueno(ctx, { x: 258, y: G + 62, s: 1.0, mood: 'fear', pose: 'walk', t });
  P.fog(ctx, W, H, t, 0.16);
  P.vignette(ctx, W, H, 0.5);
}

// -------------------------------------- D. el tribunal militar la condena
function tribunalCondena(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.12, 1.0, 360, 440);
  Q.documento(ctx, 360, 440, 1.25, { title: 'SENTENCIA', rot: -0.05 });
  ctx.restore();
  P.labelChip(ctx, 'HECHO DOCUMENTADO', 360, 192, { size: 27, bg: 'rgba(46,96,62,0.95)', border: 'rgba(160,230,180,0.7)' });
  P.labelChip(ctx, 'un tribunal militar la condena a muerte', 360, 694, { size: 23 });
  P.labelChip(ctx, 'por conspirar contra el gobierno de Pedro Santana', 360, 748, { size: 20, bg: 'rgba(28,16,48,0.85)' });
  P.vignette(ctx, W, H, 0.5);
}

// ------------------------------------------------- E. el trato de la noche
function elTrato(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  Q.boveda(ctx, W, 430);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 440);
  Q.dosCartas(ctx, 360, 440, 640,
    { tag: 'SI DELATA', lines: [{ t: 'destierro', size: 30 }, { t: 'salva la vida', size: 24, col: '#cfe6c8' }], col: '#4f7a46' },
    { tag: 'SI CALLA', lines: [{ t: 'fusilamiento', size: 30 }, { t: 'al amanecer', size: 24, col: '#f0cfcc' }], col: '#8c3a34' });
  ctx.restore();
  P.labelChip(ctx, 'LE OFRECIERON UN TRATO', 360, 214, { size: 29, bg: 'rgba(40,26,74,0.95)', border: 'rgba(255,216,77,0.7)' });
  P.labelChip(ctx, 'la noche antes del fusilamiento', 360, 694, { size: 23 });
  P.vignette(ctx, W, H, 0.5);
}

// ------------------------------- F. el aniversario: la bandera que ella cosio
function aniversario(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.06, 360, 400);
  Q.bandera(ctx, 360, 390, 1.0, t);
  ctx.restore();
  P.dateCard(ctx, 360, 652, [
    { t: '27 DE FEBRERO', size: 38 },
    { t: 'un año justo desde', size: 26, col: '#e7dcff' },
    { t: 'la independencia', size: 26, col: '#e7dcff' },
  ], 500);
  P.labelChip(ctx, 'HECHO DOCUMENTADO', 360, 186, { size: 27, bg: 'rgba(46,96,62,0.95)', border: 'rgba(160,230,180,0.7)' });
  P.vignette(ctx, W, H, 0.45);
}

// -------------------------------- G. el parentesco: ella y su sobrino, 1844
function parentesco(ctx, t, lt, d) {
  Q.nocheInterior(ctx, W, H);
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 440);
  Q.retrato(ctx, 212, 420, 1.0);
  Q.retratoHombre(ctx, 512, 470, 0.88);
  ctx.strokeStyle = 'rgba(255,216,77,0.8)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(336, 440); ctx.lineTo(392, 460); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  P.labelChip(ctx, 'su sobrino', 512, 636, { size: 22, bg: 'rgba(255,216,77,0.95)', fg: '#2a1f14' });
  P.labelChip(ctx, 'Francisco del Rosario Sánchez', 360, 696, { size: 24 });
  P.labelChip(ctx, 'fundador de la República Dominicana, 1844', 360, 750, { size: 21, bg: 'rgba(28,16,48,0.85)' });
  P.vignette(ctx, W, H, 0.48);
}


// --------------------------------- H. cierre: las tres llamadas a la accion
function filaLlamada(ctx, x, y, w, icono, titulo, sub, k) {
  if (k <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = k;
  const dy = (1 - k) * 22;
  const h = 104;
  ctx.beginPath(); A.rr(ctx, x - w / 2, y - h / 2 + dy, w, h, 24);
  A.fs(ctx, 'rgba(18,11,36,0.93)', 4);
  // icono en su caja
  const ix = x - w / 2 + 56, iy = y + dy;
  ctx.beginPath(); A.rr(ctx, ix - 34, iy - 34, 68, 68, 20);
  A.fs(ctx, '#6d33d6', 0);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (icono === 'bocadillo') {
    ctx.beginPath(); A.rr(ctx, ix - 20, iy - 18, 40, 28, 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ix - 7, iy + 10); ctx.lineTo(ix - 3, iy + 20); ctx.lineTo(ix + 6, iy + 10); ctx.stroke();
  } else if (icono === 'flecha') {
    ctx.beginPath(); ctx.moveTo(ix - 20, iy); ctx.lineTo(ix + 18, iy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ix + 4, iy - 14); ctx.lineTo(ix + 19, iy); ctx.lineTo(ix + 4, iy + 14); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(ix, iy, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ix - 11, iy); ctx.lineTo(ix + 11, iy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ix, iy - 11); ctx.lineTo(ix, iy + 11); ctx.stroke();
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '700 32px Poppins'; ctx.fillStyle = '#ffd84d';
  ctx.fillText(titulo, x - w / 2 + 108, y - 14 + dy);
  ctx.font = '700 22px Poppins'; ctx.fillStyle = '#e7dcff';
  ctx.fillText(sub, x - w / 2 + 108, y + 20 + dy);
  ctx.textAlign = 'center';
  ctx.restore();
}

function llamadas(ctx, t, lt, d) {
  // el Panteón de día, en calido, como fondo del cierre
  Q.diaCalido(ctx, W, H);
  P.cloud(ctx, 140, 250, 0.9, 'rgba(255,255,255,0.8)');
  P.cloud(ctx, 580, 318, 0.7, 'rgba(255,255,255,0.7)');
  ctx.beginPath(); ctx.rect(0, G + 34, W, H - G - 34); A.fs(ctx, '#c3b393', 0);
  ctx.strokeStyle = 'rgba(120,102,74,0.38)'; ctx.lineWidth = 3;
  for (let i = 1; i < 7; i++) {
    const yy = G + 34 + Math.pow(i / 7, 1.7) * (H - G - 34);
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
  }
  ctx.save(); pushIn(ctx, lt, d, 1.0, 1.05, 360, 640);
  Q.fachadaPanteon(ctx, 360, G - 40, 1.24, { open: 1, col: '#8d7fb8', ped: '#9a8cc4', colCol: '#a294cd' });
  Q.hazLuz(ctx, 360, G - 250, G - 40, 130, 0.35);
  Q.llama(ctx, 634, G + 56, 0.9, t, 1);
  ctx.restore();
  // velo para que lean las tarjetas
  ctx.fillStyle = 'rgba(22,14,44,0.62)'; ctx.fillRect(0, 0, W, H);
  filaLlamada(ctx, 360, 300, 600, 'bocadillo', 'COMENTA', 'qué leyenda cuento ahora',
    ease(clamp(lt / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 430, 600, 'flecha', 'MÁNDASELO', 'al que cruza la Zona de madrugada',
    ease(clamp((lt - 2.3) / 0.5, 0, 1)));
  filaLlamada(ctx, 360, 560, 600, 'mas', 'SÍGUEME', 'la próxima leyenda empieza pronto',
    ease(clamp((lt - 5.4) / 0.5, 0, 1)));
  P.vignette(ctx, W, H, 0.4);
}

// ------------------------------------------------------------- montaje
const SHOTS = [
  { a: 0.00,  b: 4.18,  f: gancho,             chip: null },
  { a: 4.18,  b: 8.22,  f: puertaCierra,       chip: null },
  { a: 8.22,  b: 12.91, f: presentaDueno,      chip: null },
  { a: 12.91, b: 18.08, f: verjaTresMadrugada, chip: null },
  { a: 18.08, b: 22.05, f: laVeDeEspaldas,     chip: null },
  { a: 22.05, b: 26.10, f: laSigue,            chip: null },
  { a: 26.10, b: 30.14, f: fachadaNoche,       chip: null },
  { a: 30.14, b: 33.78, f: ganoLaB,            chip: null },
  { a: 33.78, b: 36.00, f: llamaBaja,          chip: null },
  { a: 36.00, b: 38.82, f: empujaPuerta,       chip: null },
  { a: 38.82, b: 43.82, f: senalaLapida,       chip: null },
  { a: 43.82, b: 45.98, f: elNombre,           chip: null },
  { a: 45.98, b: 50.50, f: esaMujerExistio,    chip: null },
  { a: 50.50, b: 55.01, f: parentesco,         chip: null },
  { a: 55.01, b: 57.97, f: tribunalCondena,    chip: null },
  { a: 57.97, b: 61.65, f: elTrato,            chip: null },
  { a: 61.65, b: 68.00, f: dijoQueNo,          chip: null },
  { a: 68.00, b: 71.90, f: anio1845,           chip: null },
  { a: 71.90, b: 75.44, f: aniversario,        chip: null },
  { a: 75.44, b: 78.38, f: nombrame,           chip: null },
  { a: 78.38, b: 80.65, f: sePuertaAbre,       chip: null },
  { a: 80.65, b: 84.97, f: leyendaVsDato,      chip: null },
  { a: 84.97, b: 90.97, f: laProvincia,        chip: null },
  { a: 90.97, b: 199.0, f: llamadas,           chip: null },
];

module.exports = { SHOTS, W, H, G };
