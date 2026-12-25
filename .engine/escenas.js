'use strict';
// Planos del dato del 25/12/2026: el Panteón Nacional fue iglesia jesuita,
// almacén de tabaco, teatro y oficinas antes de ser panteón (ficha 9).
const A = require('./art.js');
const P = require('./props.js');
const PC = require('./props_colonial.js');
const T = require('./props_tabaco.js');
const { C, rr, fs, ell, OUT } = A;

const W = 720, H = 1280;
const SUELO = Math.round(H * 0.62);   // 794

// ----------------------------------------------------------------- utilidades
function fondoNoche(ctx) {
  ctx.fillStyle = P.grad(ctx, 0, 0, 0, H, [[0, '#120c2b'], [0.5, '#1e1540'], [1, '#2a1f4e']]);
  ctx.fillRect(0, 0, W, H);
}
function fondoInterior(ctx) {
  ctx.fillStyle = P.grad(ctx, 0, 0, 0, H, [[0, '#191134'], [0.58, '#241a46'], [1, '#150e2c']]);
  ctx.fillRect(0, 0, W, H);
}
function ambiente(ctx, t, niebla) {
  P.fog(ctx, W, H, t, niebla == null ? 0.5 : niebla);
  P.vignette(ctx, W, H, 0.5);
}
// barrido de luz cálida desde arriba
function luzAlta(ctx, x, k) {
  const g = ctx.createRadialGradient(x, 120, 20, x, 120, 560);
  g.addColorStop(0, `rgba(255,214,140,${0.3 * k})`);
  g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// franja de texto para las llamadas, bajo los subtítulos
function llamada(ctx, lineas, k) {
  ctx.save();
  ctx.globalAlpha = k;
  lineas.forEach((ln, i) => {
    const y = 1086 + i * 62;
    ctx.font = `700 ${ln.size || 40}px Poppins`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = (ln.size || 40) * 0.26; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
    ctx.strokeText(ln.t, W / 2, y);
    ctx.fillStyle = ln.col || '#ffffff';
    ctx.fillText(ln.t, W / 2, y);
  });
  ctx.restore();
}
// paneles de interior: bóveda + columnas + suelo
function naveInterior(ctx, t, opt = {}) {
  fondoInterior(ctx);
  PC.boveda(ctx, W, 430, { col: opt.col || '#2e2450' });
  PC.columna(ctx, 74, 300, SUELO, 50, { col: '#43356d' });
  PC.columna(ctx, W - 74, 300, SUELO, 50, { col: '#43356d' });
  PC.sueloRejilla(ctx, W, H, SUELO, t, { col: '#2a2049' });
}

// ----------------------------------------------------------------- planos
const SHOTS = [

// 1 · 0.0-4.4  fachada entera de noche, alguien pequeño delante
{ a: 0, b: 4.4, f(ctx, t) {
  fondoNoche(ctx);
  for (let i = 0; i < 26; i++) {
    const r = (Math.sin(i * 91.7) * 43758.5) % 1;
    ell(ctx, 40 + Math.abs(r) * (W - 80), 150 + Math.abs(Math.cos(i * 3.1)) * 150, 2.2, 2.2,
        `rgba(235,225,255,${0.3 + 0.35 * Math.abs(Math.sin(t * 1.4 + i))})`, 0);
  }
  PC.casaColonial(ctx, 46, SUELO, 0.72, { h: 300 });
  PC.casaColonial(ctx, W - 46, SUELO, 0.72, { h: 290 });
  PC.fachadaPanteon(ctx, W / 2, SUELO, 0.82, { open: 0.1 });
  PC.farol(ctx, 128, SUELO - 190, 1, t, 1);
  PC.farol(ctx, W - 128, SUELO - 190, 1, t, 1);
  PC.adoquines(ctx, W, H, SUELO + 54);
  A.person(ctx, { x: W / 2 + 128, y: SUELO + 150, s: 0.74, shirt: '#2f5f9c', pants: '#2a3450',
                  skin: C.skin[1], mood: 'surprise', pose: 'stand', t });
  P.labelChip(ctx, 'Panteón Nacional', W / 2, 232, { size: 32 });
  P.labelChip(ctx, 'Zona Colonial, Santo Domingo', W / 2, 294, { size: 25 });
  ambiente(ctx, t, 0.5);
} },

// 2 · 4.4-8.4  la puerta entreabierta: lo que hubo dentro hace dos siglos
{ a: 4.4, b: 8.4, f(ctx, t, lt) {
  fondoNoche(ctx);
  const open = Math.min(0.72, lt * 0.26);
  ctx.beginPath(); rr(ctx, 40, 210, W - 80, SUELO - 180, 10); fs(ctx, '#4b3c76', 7);
  for (let i = -1; i <= 1; i += 2) PC.columna(ctx, W / 2 + i * 206, 250, SUELO, 54, { col: '#5d4c8c' });
  PC.puertaDoble(ctx, W / 2, SUELO, 250, 360, open, { wood: '#a9763f' });
  PC.hazLuz(ctx, W / 2, SUELO - 360, SUELO, 230, 0.5 + 0.3 * Math.sin(t * 2));
  ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (lt - 1.1) / 1.2));
  T.paca(ctx, W / 2 - 52, SUELO - 10, 0.5);
  T.paca(ctx, W / 2 + 46, SUELO - 10, 0.5);
  T.paca(ctx, W / 2 - 6, SUELO - 58, 0.5);
  ctx.restore();
  PC.adoquines(ctx, W, H, SUELO + 54);
  A.person(ctx, { x: W / 2 - 212, y: SUELO + 128, s: 0.6, shirt: '#2f5f9c', pants: '#2a3450',
                  skin: C.skin[1], mood: 'surprise', pose: 'point', t });
  P.labelChip(ctx, 'hace más de doscientos años', W / 2, 236, { size: 27 });
  ambiente(ctx, t, 0.45);
} },

// 3 · 8.4-13.1  dentro: pacas de tabaco hasta la bóveda
{ a: 8.4, b: 13.1, f(ctx, t, lt) {
  naveInterior(ctx, t);
  luzAlta(ctx, W / 2, 0.8);
  T.pilaPacas(ctx, 170, SUELO, 0.78, 4);
  T.pilaPacas(ctx, W / 2, SUELO, 0.86, 5);
  T.pilaPacas(ctx, W - 170, SUELO, 0.78, 4);
  T.hojasCayendo(ctx, W, 980, t, 9, 3);
  A.person(ctx, { x: W / 2 + 232, y: SUELO + 128, s: 0.58, shirt: '#2f5f9c', pants: '#2a3450',
                  skin: C.skin[1], mood: 'surprise', pose: 'stand', t });
  if (lt > 0.5) P.labelChip(ctx, 'pacas de tabaco', 206, 250, { size: 28 });
  ambiente(ctx, t, 0.4);
} },

// 4 · 13.1-16.3  las pacas se van y quedan las tumbas
{ a: 13.1, b: 16.3, f(ctx, t, lt) {
  naveInterior(ctx, t);
  const k = Math.max(0, 1 - lt / 1.3);
  ctx.save(); ctx.globalAlpha = k * 0.8;
  T.pilaPacas(ctx, 170, SUELO, 0.78, 3);
  T.pilaPacas(ctx, W - 170, SUELO, 0.78, 3);
  ctx.restore();
  const g = Math.min(1, Math.max(0, (lt - 0.5) / 1.1));
  ctx.save(); ctx.globalAlpha = g;
  PC.lapida(ctx, 176, SUELO - 20, 150, 196, {});
  PC.lapida(ctx, W / 2, SUELO - 20, 162, 220, {});
  PC.lapida(ctx, W - 176, SUELO - 20, 150, 196, {});
  ctx.restore();
  PC.llama(ctx, W / 2, SUELO - 250, 0.95 * g, t, g);
  if (lt > 1.4) P.labelChip(ctx, 'hoy: tumbas de héroes nacionales', W / 2, 252, { size: 26 });
  ambiente(ctx, t, 0.5);
} },

// 5 · 16.3-20.4  ficha del sitio
{ a: 16.3, b: 20.4, f(ctx, t, lt) {
  fondoNoche(ctx);
  PC.fachadaPanteon(ctx, W / 2, SUELO + 30, 0.9, { open: 0.14 });
  PC.adoquines(ctx, W, H, SUELO + 84);
  PC.bandera(ctx, 116, 474, 0.74, t, {});
  P.labelChip(ctx, 'Panteón Nacional', W / 2, 212, { size: 33 });
  if (lt > 1.6) P.labelChip(ctx, 'Zona Colonial · Santo Domingo', W / 2, 276, { size: 26 });
  ambiente(ctx, t, 0.42);
} },

// 6 · 20.4-25.2  no nació para esto: iglesia de los jesuitas
{ a: 20.4, b: 25.2, f(ctx, t, lt) {
  naveInterior(ctx, t, { col: '#332758' });
  luzAlta(ctx, W / 2, 0.55);
  T.altar(ctx, W / 2, SUELO - 8, 0.92, t, {});
  T.jesuita(ctx, { x: 150, y: SUELO + 130, s: 0.86, t, mood: 'calm', pose: 'open' });
  T.jesuita(ctx, { x: W - 150, y: SUELO + 130, s: 0.86, t, mood: 'calm' });
  if (lt > 1.9) P.labelChip(ctx, 'iglesia de los jesuitas', W / 2, 246, { size: 29 });
  ambiente(ctx, t, 0.4);
} },

// 7 · 25.2-28.1  abre al culto en 1715
{ a: 25.2, b: 28.1, f(ctx, t, lt) {
  naveInterior(ctx, t, { col: '#332758' });
  luzAlta(ctx, W / 2, 0.7);
  T.altar(ctx, W / 2, SUELO - 8, 0.82, t, {});
  T.jesuita(ctx, { x: W / 2 - 224, y: SUELO + 118, s: 0.8, t, mood: 'calm' });
  T.jesuita(ctx, { x: W / 2 + 224, y: SUELO + 118, s: 0.8, t, mood: 'calm', pose: 'open' });
  const k = Math.min(1, lt / 0.5);
  ctx.save(); ctx.globalAlpha = k;
  P.dateCard(ctx, W / 2, 250, [{ t: '1715', size: 70, col: PC.GOLD },
                               { t: 'abre al culto', size: 32 }], 350);
  ctx.restore();
  ambiente(ctx, t, 0.38);
} },

// 8 · 28.1-33.6  1767: el rey expulsa a los jesuitas
{ a: 28.1, b: 33.6, f(ctx, t, lt) {
  fondoInterior(ctx);
  PC.boveda(ctx, W, 430, { col: '#2b2250' });
  PC.sueloRejilla(ctx, W, H, SUELO, t, { col: '#271e46' });
  PC.puertaDoble(ctx, W / 2, SUELO, 230, 330, 0.8, { wood: '#8e6335' });
  PC.hazLuz(ctx, W / 2, SUELO - 330, SUELO, 210, 0.55);
  // los jesuitas salen hacia la puerta
  const march = Math.min(1, lt / 3.4);
  T.jesuita(ctx, { x: 168 + march * 128, y: SUELO + 134, s: 0.8, t, mood: 'sad' });
  T.jesuita(ctx, { x: W - 168 - march * 128, y: SUELO + 134, s: 0.8, t, mood: 'sad' });
  T.cedulaReal(ctx, W / 2, 330, 0.92, { rot: -0.06 });
  if (lt > 2.2) P.labelChip(ctx, '1767 · expulsados de todas las colonias', W / 2, 604, { size: 25 });
  ambiente(ctx, t, 0.45);
} },

// 9 · 33.6-37.7  el templo vacío
{ a: 33.6, b: 37.7, f(ctx, t, lt) {
  naveInterior(ctx, t, { col: '#241c46' });
  PC.hazLuz(ctx, W / 2, 300, SUELO, 300, 0.42);
  // el retablo desnudo que dejaron atrás
  ctx.save(); ctx.globalAlpha = 0.34;
  T.altar(ctx, W / 2, SUELO - 8, 0.86, t, { col: '#2b2350' });
  ctx.restore();
  // polvo suspendido
  for (let i = 0; i < 34; i++) {
    const r = Math.abs((Math.sin(i * 57.7) * 43758.5) % 1);
    ell(ctx, 180 + r * 360, 340 + ((t * 14 + r * 420) % 440), 2.6, 2.6,
        `rgba(255,228,180,${0.18 + 0.2 * r})`, 0);
  }
  if (lt > 0.7) P.labelChip(ctx, 'el templo quedó vacío', W / 2, 254, { size: 29 });
  ambiente(ctx, t, 0.62);
} },

// 10 · 37.7-42.0  almacén de tabaco
{ a: 37.7, b: 42, f(ctx, t, lt) {
  naveInterior(ctx, t, { col: '#2f2451' });
  luzAlta(ctx, 240, 0.5);
  T.pilaPacas(ctx, 158, SUELO, 0.72, 3);
  T.pilaPacas(ctx, 320, SUELO, 0.72, 4);
  T.pilaPacas(ctx, W - 150, SUELO, 0.72, 3);
  // cargador con una paca al hombro
  A.person(ctx, { x: 500, y: SUELO + 96, s: 0.62, shirt: '#8a5a32', pants: '#3d3357',
                  skin: C.skin[2], mood: 'calm', pose: 'up', t, hat: 'straw' });
  T.paca(ctx, 500, 748, 0.44);
  T.hojasCayendo(ctx, W, 980, t, 7, 8);
  if (lt > 0.8) P.labelChip(ctx, 'almacén de tabaco', W / 2, 250, { size: 30 });
  ambiente(ctx, t, 0.4);
} },

// 11 · 42.0-43.9  teatro
{ a: 42, b: 43.9, f(ctx, t, lt) {
  fondoInterior(ctx);
  T.teatro(ctx, W, SUELO, t, { open: 0.58 });
  PC.sueloRejilla(ctx, W, H, SUELO + 40, t, { col: '#241c44' });
  P.labelChip(ctx, 'después, teatro', W / 2, 252, { size: 32 });
  ambiente(ctx, t, 0.34);
} },

// 12 · 43.9-46.3  oficinas del gobierno
{ a: 43.9, b: 46.3, f(ctx, t, lt) {
  naveInterior(ctx, t, { col: '#2b2250' });
  T.escritorio(ctx, 168, SUELO + 34, 0.96, { pilas: 2 });
  T.escritorio(ctx, W - 168, SUELO + 34, 0.96, { pilas: 2 });
  A.person(ctx, { x: W / 2, y: SUELO + 102, s: 0.82, shirt: '#4a4070', pants: '#2f2a50',
                  skin: C.skin[1], mood: 'calm', pose: 'stand', t });
  T.sello(ctx, W - 168, SUELO - 120, 1.15, null);
  P.labelChip(ctx, 'después, oficinas del gobierno', W / 2, 252, { size: 27 });
  ambiente(ctx, t, 0.36);
} },

// 13 · 46.3-50.3  cómo se sabe
{ a: 46.3, b: 50.3, f(ctx, t, lt) {
  fondoInterior(ctx);
  PC.sueloRejilla(ctx, W, H, SUELO, t, { col: '#271e46' });
  P.newspaper(ctx, 232, 446, 1.08, -0.08, 'LISTÍN DIARIO', 'TABACO');
  PC.documento(ctx, W - 214, 470, 1.0, {});
  P.labelChip(ctx, 'está documentado', W / 2, 234, { size: 30 });
  if (lt > 1.8) P.labelChip(ctx, 'prensa y registros de la Ciudad Colonial', W / 2, 700, { size: 24 });
  ambiente(ctx, t, 0.4);
} },

// 14 · 50.3-55.3  1956: una ley lo declara Panteón
{ a: 50.3, b: 55.3, f(ctx, t, lt) {
  fondoNoche(ctx);
  PC.fachadaPanteon(ctx, W / 2, SUELO + 30, 0.86, { open: 0.3 });
  PC.adoquines(ctx, W, H, SUELO + 84);
  PC.hazLuz(ctx, W / 2, SUELO - 150, SUELO + 30, 170, 0.5);
  const k = Math.min(1, Math.max(0, (lt - 0.6) / 0.6));
  ctx.save(); ctx.globalAlpha = k;
  P.dateCard(ctx, W / 2, 256, [{ t: '1956', size: 70, col: PC.GOLD },
                               { t: 'una ley lo declara', size: 28 },
                               { t: 'Panteón Nacional', size: 30 }], 390);
  ctx.restore();
  ambiente(ctx, t, 0.42);
} },

// 15 · 55.3-58.2  quién reposa dentro
{ a: 55.3, b: 58.2, f(ctx, t, lt) {
  naveInterior(ctx, t, { col: '#2e2450' });
  PC.lapida(ctx, W / 2, SUELO - 10, 230, 280, {});
  PC.llama(ctx, W / 2, SUELO - 310, 1.0, t, 1);
  PC.retratoHombre(ctx, 168, 452, 0.84, {});
  P.labelChip(ctx, 'Emilio Prud\u2019Homme', W / 2, 252, { size: 28 });
  ambiente(ctx, t, 0.4);
} },

// 16 · 58.2-60.6  lo que queda hoy: la letra del himno
{ a: 58.2, b: 60.6, f(ctx, t, lt) {
  fondoNoche(ctx);
  PC.sueloRejilla(ctx, W, H, SUELO, t, { col: '#271e46' });
  PC.bandera(ctx, W / 2, 430, 1.45, t, {});
  for (let i = 0; i < 5; i++) {
    const x = 150 + i * 105, y = 690 + Math.sin(t * 2 + i) * 26;
    ctx.font = '700 70px Poppins';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 15; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
    ctx.strokeText('\u266a', x, y);
    ctx.fillStyle = PC.GOLD; ctx.fillText('\u266a', x, y);
  }
  P.labelChip(ctx, 'escribió la letra del himno nacional', W / 2, 190, { size: 25 });
  ambiente(ctx, t, 0.38);
} },

// 17 · 60.6-64.3  las cuatro vidas del edificio
{ a: 60.6, b: 64.3, f(ctx, t, lt) {
  fondoInterior(ctx);
  const cajas = [
    { x: 196, y: 300, lab: 'iglesia', dib: (cx, cy) => { T.altar(ctx, cx, cy + 74, 0.38, t, {}); } },
    { x: 524, y: 300, lab: 'tabaco', dib: (cx, cy) => { T.pilaPacas(ctx, cx, cy + 74, 0.42, 3); } },
    { x: 196, y: 560, lab: 'teatro', dib: (cx, cy) => {
        ctx.save(); ctx.translate(cx - 150, cy - 112); ctx.scale(0.42, 0.42);
        T.teatro(ctx, 720, 440, t, { open: 0.6 }); ctx.restore(); } },
    { x: 524, y: 560, lab: 'panteón', dib: (cx, cy) => {
        PC.lapida(ctx, cx, cy + 72, 92, 116, {}); PC.llama(ctx, cx, cy - 46, 0.5, t, 1); } },
  ];
  cajas.forEach((b, i) => {
    const k = Math.min(1, Math.max(0, (lt - i * 0.42) / 0.4));
    ctx.save(); ctx.globalAlpha = k;
    ctx.beginPath(); rr(ctx, b.x - 148, b.y - 112, 296, 224, 18);
    fs(ctx, 'rgba(20,13,42,0.82)', 5);
    ctx.save();
    ctx.beginPath(); rr(ctx, b.x - 148, b.y - 112, 296, 224, 18); ctx.clip();
    b.dib(b.x, b.y);
    ctx.restore();
    P.labelChip(ctx, b.lab, b.x, b.y + 84, { size: 24 });
    ctx.restore();
  });
  P.labelChip(ctx, 'casi dos siglos siendo otra cosa', W / 2, 160, { size: 26 });
  ambiente(ctx, t, 0.3);
} },

// 18 · 64.3-68.3  llamada 1
{ a: 64.3, b: 68.3, f(ctx, t, lt) {
  fondoNoche(ctx);
  PC.fachadaPanteon(ctx, W / 2, SUELO - 40, 0.74, { open: 0.2 });
  PC.adoquines(ctx, W, H, SUELO + 14);
  PC.farol(ctx, 112, SUELO - 220, 1, t, 1);
  PC.farol(ctx, W - 112, SUELO - 220, 1, t, 1);
  llamada(ctx, [{ t: 'Comenta: ¿qué edificio de tu pueblo', size: 34 },
                { t: 'fue otra cosa antes?', size: 34, col: PC.GOLD }], Math.min(1, lt / 0.5));
  ambiente(ctx, t, 0.42);
} },

// 19 · 68.3-71.2  llamada 2
{ a: 68.3, b: 71.2, f(ctx, t, lt) {
  fondoNoche(ctx);
  PC.fachadaPanteon(ctx, W / 2, SUELO - 40, 0.74, { open: 0.26 });
  PC.adoquines(ctx, W, H, SUELO + 14);
  A.person(ctx, { x: 150, y: SUELO + 70, s: 0.56, shirt: '#2f5f9c', pants: '#2a3450',
                  skin: C.skin[1], mood: 'happy', pose: 'walk', t });
  A.person(ctx, { x: W - 150, y: SUELO + 70, s: 0.56, shirt: '#8a4a6a', pants: '#2f2a50',
                  skin: C.skin[2], mood: 'happy', pose: 'walk', t, hairStyle: 'long' });
  llamada(ctx, [{ t: 'Mándaselo a quien pasa', size: 36 },
                { t: 'por delante cada día', size: 36, col: PC.GOLD }], Math.min(1, lt / 0.4));
  ambiente(ctx, t, 0.4);
} },

// 20 · 71.2-fin  llamada 3
{ a: 71.2, b: 999, f(ctx, t, lt) {
  fondoNoche(ctx);
  PC.fachadaPanteon(ctx, W / 2, SUELO - 40, 0.78, { open: 0.34 });
  PC.hazLuz(ctx, W / 2, SUELO - 220, SUELO - 40, 160, 0.5);
  PC.adoquines(ctx, W, H, SUELO + 14);
  PC.bandera(ctx, 108, 300, 0.72, t, {});
  llamada(ctx, [{ t: 'Sigue para más datos reales', size: 36 },
                { t: 'de República Dominicana', size: 36, col: PC.GOLD }], Math.min(1, lt / 0.4));
  ambiente(ctx, t, 0.38);
} },

];

module.exports = { SHOTS, W, H, SUELO };
