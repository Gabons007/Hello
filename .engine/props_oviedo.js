'use strict';
// El espíritu de Oviedo (Pedernales) — props propios de la saga.
// Pueblo de madera, ciclón, liceo con su patio, aula, cocina de Mercedes,
// corte de tierra con los dos Oviedos y la laguna.
const A = require('./art.js');
const P = require('./props.js');
const { C, rr, fs, ell, OUT } = A;

const T = {
  nocheAlta: '#17102e',
  nocheBaja: '#2a1c4a',
  tarde: '#5b3a6b',
  tierra: '#4a3a52',
  tierraOscura: '#36293f',
  cal: '#e8dfc9',
  calSombra: '#c9bfa6',
  zinc: '#9aa6ae',
  zincViejo: '#79838b',
  verde: '#2f6b4f',
  caqui: '#c9a86a',
  celeste: '#8fc2dd',
};

// ------------------------------------------------------------------ cielos
function cieloNoche(ctx, W, H, opt = {}) {
  P.grad(ctx, 0, 0, 0, H, [[0, opt.alto || T.nocheAlta], [1, opt.bajo || T.nocheBaja]]);
  ctx.fillRect(0, 0, W, H);
  const n = opt.estrellas == null ? 34 : opt.estrellas;
  for (let i = 0; i < n; i++) {
    const x = ((i * 137) % W), y = ((i * 71) % 420) + 40;
    ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,248,214,${0.3 + (i % 4) * 0.14})`; ctx.fill();
  }
}

function cieloCiclon(ctx, W, H, t) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#120c24'], [0.55, '#2b1c46'], [1, '#3b2a52']]);
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) {                       // nubes corriendo
    const x = ((t * (70 + i * 16) + i * 260) % (W + 420)) - 210;
    const y = 90 + i * 52;
    ctx.save(); ctx.globalAlpha = 0.5;
    ctx.beginPath(); ell(ctx, x, y, 170 - i * 8, 26 - i, 'rgba(60,44,96,0.95)', 0);
    ctx.restore();
  }
}

function cieloAmanecer(ctx, W, H) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#4a3566'], [0.5, '#8a5a6b'], [1, '#c98a6a']]);
  ctx.fillRect(0, 0, W, H);
}

function cieloDia(ctx, W, H) {
  P.grad(ctx, 0, 0, 0, H, [[0, '#4f8fc0'], [1, '#9fd0e4']]);
  ctx.fillRect(0, 0, W, H);
}

// --------------------------------------------------------------- el pueblo
// fila de casas de madera; ruina=true las deja volcadas y sin techo
function filaCasas(ctx, W, yBase, s, opt = {}) {
  const xs = opt.xs || [110, 300, 500, 660];
  xs.forEach((x, i) => {
    if (opt.ruina) {
      ctx.save();
      ctx.translate(x, yBase); ctx.rotate((i % 2 ? 1 : -1) * (0.18 + i * 0.04));
      ctx.translate(-x, -yBase);
      ctx.globalAlpha = 0.95;
      ctx.beginPath(); rr(ctx, x - 62 * s, yBase - 48 * s, 124 * s, 48 * s, 4 * s);
      fs(ctx, '#6d4a2c', 5 * s);
      ctx.beginPath();
      ctx.moveTo(x - 96 * s, yBase - 44 * s); ctx.lineTo(x - 6 * s, yBase - 104 * s);
      ctx.lineTo(x + 78 * s, yBase - 40 * s); ctx.closePath();
      fs(ctx, '#79838b', 5 * s);
      ctx.save();
      ctx.lineWidth = 7 * s; ctx.strokeStyle = '#8a5a32'; ctx.lineCap = 'round';
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(x + k * 40 * s - 30 * s, yBase - 6 * s);
        ctx.lineTo(x + k * 40 * s + 34 * s, yBase - 62 * s - Math.abs(k) * 14 * s);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    } else {
      P.woodHouse(ctx, x, yBase, s, {
        col: opt.col || (i % 2 ? '#b2794a' : '#a86f52'),
        roof: opt.roof || T.zinc,
        win: opt.luz ? '#ffd98a' : '#3b4a6b',
        door: opt.door || '#5e3f26',
      });
    }
  });
}

// edificio del ayuntamiento: bloque de cemento, el único que aguantó
function ayuntamiento(ctx, x, yBase, s, opt = {}) {
  const w = 230 * s, h = 150 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 6 * s);
  fs(ctx, opt.col || T.cal, 5.5 * s);
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h - 16 * s, w + 18 * s, 20 * s, 5 * s);
  fs(ctx, opt.cornisa || T.calSombra, 5 * s);
  // puerta y ventanas
  ctx.beginPath(); rr(ctx, x - 26 * s, yBase - 84 * s, 52 * s, 84 * s, 5 * s);
  fs(ctx, '#4a3a52', 5 * s);
  for (const sg of [-1, 1]) {
    ctx.beginPath(); rr(ctx, x + sg * 72 * s - 24 * s, yBase - 110 * s, 48 * s, 42 * s, 4 * s);
    fs(ctx, opt.win || '#3b4a6b', 4.5 * s);
  }
  if (opt.rotulo !== false) {
    ctx.font = `700 ${17 * s}px Poppins`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = OUT;
    ctx.fillText('AYUNTAMIENTO', x, yBase - h - 6 * s);
  }
  if (opt.grietas) {
    P.crack(ctx, x - 70 * s, yBase - h + 24 * s, 0.9 * s, 3);
    P.crack(ctx, x + 56 * s, yBase - 40 * s, 0.7 * s, 7);
  }
}

// ------------------------------------------------------------------ liceo
function liceoFachada(ctx, x, yBase, s, opt = {}) {
  const w = 330 * s, h = 132 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 6 * s);
  fs(ctx, opt.col || '#cdbf9c', 5.5 * s);
  // techo plano
  ctx.beginPath(); rr(ctx, x - w / 2 - 12 * s, yBase - h - 18 * s, w + 24 * s, 22 * s, 5 * s);
  fs(ctx, T.zincViejo, 5 * s);
  // galería de ventanas
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); rr(ctx, x + i * 60 * s - 22 * s, yBase - 104 * s, 44 * s, 44 * s, 4 * s);
    fs(ctx, opt.luz ? '#ffd98a' : '#2d3c5e', 4.5 * s);
  }
  // puerta
  ctx.beginPath(); rr(ctx, x - 30 * s, yBase - 66 * s, 60 * s, 66 * s, 5 * s);
  fs(ctx, '#46344f', 5 * s);
  if (opt.rotulo !== false) {
    ctx.font = `700 ${18 * s}px Poppins`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = OUT;
    ctx.fillText('LICEO', x, yBase - h - 8 * s);
  }
}

// verja de tubos del patio
function verjaTubos(ctx, x0, x1, yBase, opt = {}) {
  const h = opt.h || 96, col = opt.col || '#4a4166';
  ctx.save();
  ctx.lineWidth = 7; ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let x = x0; x <= x1; x += 26) {
    ctx.beginPath(); ctx.moveTo(x, yBase); ctx.lineTo(x, yBase - h); ctx.stroke();
  }
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x0, yBase - h); ctx.lineTo(x1, yBase - h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x0, yBase - h * 0.45); ctx.lineTo(x1, yBase - h * 0.45); ctx.stroke();
  ctx.restore();
}

// suelo de cemento del patio, con juntas
function pisoPatio(ctx, W, H, y, opt = {}) {
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  fs(ctx, opt.col || '#3c3350', 0);
  ctx.save();
  ctx.strokeStyle = opt.junta || 'rgba(255,255,255,0.10)'; ctx.lineWidth = 3;
  for (let i = 1; i <= 5; i++) {
    const yy = y + (H - y) * (i / 6) * (i / 6);
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
  }
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(W / 2 + i * 60, y); ctx.lineTo(W / 2 + i * 300, H); ctx.stroke();
  }
  ctx.restore();
}

// canasta de baloncesto, para que el patio se lea como patio de escuela
function canasta(ctx, x, yBase, s) {
  ctx.save();
  ctx.lineWidth = 9 * s; ctx.strokeStyle = '#5a5070'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, yBase); ctx.lineTo(x, yBase - 196 * s); ctx.stroke();
  ctx.beginPath(); rr(ctx, x - 6 * s, yBase - 250 * s, 76 * s, 56 * s, 5 * s);
  fs(ctx, '#d9d2c0', 5 * s);
  ctx.beginPath(); ell(ctx, x + 32 * s, yBase - 196 * s, 22 * s, 7 * s, 'rgba(0,0,0,0)', 5 * s);
  ctx.restore();
}

function mastilBandera(ctx, x, yBase, s, t) {
  ctx.save();
  ctx.lineWidth = 7 * s; ctx.strokeStyle = '#8d8597'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, yBase); ctx.lineTo(x, yBase - 230 * s); ctx.stroke();
  ctx.restore();
  const on = 1 + Math.sin(t * 2.2) * 0.12;
  ctx.save(); ctx.translate(x, yBase - 224 * s); ctx.scale(on, 1);
  ctx.beginPath(); rr(ctx, 0, 0, 86 * s, 54 * s, 3 * s); fs(ctx, '#2d58a8', 4 * s);
  ctx.beginPath(); rr(ctx, 0, 0, 86 * s, 26 * s, 3 * s); fs(ctx, '#c4393c', 0);
  ctx.beginPath(); rr(ctx, 36 * s, 0, 14 * s, 54 * s, 0); fs(ctx, '#ffffff', 0);
  ctx.beginPath(); rr(ctx, 0, 22 * s, 86 * s, 12 * s, 0); fs(ctx, '#ffffff', 0);
  ctx.restore();
}

// ------------------------------------------------------------------- aula
function aulaInterior(ctx, W, H, y, opt = {}) {
  P.grad(ctx, 0, 0, 0, y, [[0, opt.alto || '#48406b'], [1, opt.bajo || '#5e527f']]);
  ctx.fillRect(0, 0, W, y);
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  fs(ctx, '#3a3050', 0);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 3;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, y + i * 52); ctx.lineTo(W, y + i * 52); ctx.stroke(); }
  ctx.restore();
}

function pizarra(ctx, x, y, s, texto) {
  ctx.beginPath(); rr(ctx, x - 150 * s, y - 92 * s, 300 * s, 184 * s, 8 * s);
  fs(ctx, '#2c4a3c', 6 * s);
  if (texto) {
    ctx.font = `700 ${30 * s}px Poppins`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.fillText(texto, x, y - 10 * s);
  }
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(x - 110 * s, y + 46 * s); ctx.lineTo(x + 40 * s, y + 46 * s); ctx.stroke();
  ctx.restore();
}

function pupitre(ctx, x, yBase, s, opt = {}) {
  ctx.save();
  ctx.lineWidth = 6 * s; ctx.strokeStyle = '#4e4463'; ctx.lineCap = 'round';
  for (const sg of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + sg * 38 * s, yBase); ctx.lineTo(x + sg * 30 * s, yBase - 52 * s); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); rr(ctx, x - 52 * s, yBase - 66 * s, 104 * s, 16 * s, 4 * s);
  fs(ctx, opt.col || '#b2794a', 5 * s);
  ctx.beginPath(); rr(ctx, x - 30 * s, yBase - 34 * s, 60 * s, 12 * s, 4 * s);
  fs(ctx, opt.col2 || '#8a5a32', 4.5 * s);
}

// --------------------------------------------------------------- personajes
// Yoel, 15 años: uniforme dominicano, camisa celeste y pantalón caqui, mochila
function yoel(ctx, o) {
  const s = o.s || 1;
  A.person(ctx, Object.assign({
    shirt: T.celeste, pants: T.caqui, shoe: '#2f2740',
    skin: C.skin[2], hair: C.hair[0], hairStyle: 'curly',
  }, o));
  if (o.mochila !== false) {
    const y = o.y - 86 * s - 92 * s;                 // alto del torso
    ctx.beginPath(); rr(ctx, o.x + (o.flip ? -58 : 26) * s, y + 6 * s, 34 * s, 62 * s, 10 * s);
    fs(ctx, '#2f6b4f', 5 * s);
  }
}

// Mercedes, la abuela: pelo cano recogido, bata floreada
function mercedes(ctx, o) {
  const s = o.s || 1;
  A.person(ctx, Object.assign({
    shirt: '#8e5f86', pants: '#6b4a63', shoe: '#4a3a52',
    skin: C.skin[2], hair: '#d8d2cc', hairStyle: 'bob',
  }, o));
  // flores de la bata
  const ty = o.y - 86 * s - 92 * s;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ell(ctx, o.x - 22 * s + (i % 3) * 22 * s, ty + 26 * s + Math.floor(i / 3) * 34 * s,
        6 * s, 6 * s, 'rgba(255,236,190,0.85)', 0);
  }
}

// Mercedes de niña (ocho años, 1966)
function mercedesNina(ctx, o) {
  const s = (o.s || 1) * 0.72;
  A.person(ctx, Object.assign({}, o, {
    s, shirt: '#d9d2c0', pants: '#7d6a8a', shoe: '#4a3a52',
    skin: C.skin[2], hair: C.hair[0], hairStyle: 'bob',
  }));
}

// la profesora: bata blanca de maestra, señalando la puerta
function profesora(ctx, o) {
  A.person(ctx, Object.assign({
    shirt: '#e4e0d4', pants: '#3f3558', shoe: '#2f2740',
    skin: C.skin[1], hair: C.hair[1], hairStyle: 'long',
  }, o));
}

// ----------------------------------------------------------------- cocina
function cocinaInterior(ctx, W, H, y) {
  P.grad(ctx, 0, 0, 0, y, [[0, '#3a2c4e'], [1, '#55406a']]);
  ctx.fillRect(0, 0, W, y);
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  fs(ctx, '#33294a', 0);
  // repisa con ollas
  ctx.beginPath(); rr(ctx, 40, y - 330, W - 80, 14, 5); fs(ctx, '#7a5a3c', 5);
  for (let i = 0; i < 3; i++) {
    const x = 140 + i * 180;
    ctx.beginPath(); rr(ctx, x - 34, y - 372, 68, 42, 8); fs(ctx, '#8d8597', 5);
    ctx.beginPath(); rr(ctx, x - 40, y - 378, 80, 12, 5); fs(ctx, '#6f6880', 4.5);
  }
}

function fogon(ctx, x, yBase, s, t) {
  ctx.beginPath(); rr(ctx, x - 58 * s, yBase - 56 * s, 116 * s, 56 * s, 8 * s);
  fs(ctx, '#57483f', 5 * s);
  ctx.beginPath(); ell(ctx, x, yBase - 60 * s, 44 * s, 14 * s, '#8d8597', 5 * s);
  for (let i = -1; i <= 1; i++) {
    const h = (16 + Math.sin(t * 7 + i) * 6) * s;
    ctx.beginPath();
    ctx.moveTo(x + i * 22 * s - 9 * s, yBase - 60 * s);
    ctx.quadraticCurveTo(x + i * 22 * s, yBase - 60 * s - h * 1.8, x + i * 22 * s + 9 * s, yBase - 60 * s);
    fs(ctx, 'rgba(255,176,74,0.9)', 0);
  }
}

// --------------------------------------------------- mapa, ciclón, laguna
function espiralCiclon(ctx, x, y, s, t, k) {
  if (k <= 0.01) return;
  ctx.save(); ctx.globalAlpha = k;
  ctx.translate(x, y); ctx.rotate(t * 0.8);
  for (let b = 0; b < 3; b++) {
    ctx.beginPath();
    for (let i = 0; i <= 34; i++) {
      const a = (i / 34) * Math.PI * 1.6 + (b * Math.PI * 2) / 3;
      const r = (12 + i * 2.4) * s;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.lineWidth = 16 * s; ctx.strokeStyle = 'rgba(28,16,48,0.85)'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 9 * s; ctx.strokeStyle = 'rgba(176,206,232,0.95)'; ctx.stroke();
  }
  ctx.beginPath(); ell(ctx, 0, 0, 10 * s, 10 * s, '#1c1030', 0);
  ctx.restore();
}

// laguna de Oviedo vista desde arriba, con el pueblo viejo y el nuevo
function mapaOviedo(ctx, x, y, s, opt = {}) {
  // laguna
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(60, -40);
  ctx.quadraticCurveTo(160, -70, 190, 10);
  ctx.quadraticCurveTo(210, 90, 120, 120);
  ctx.quadraticCurveTo(40, 140, 30, 60);
  ctx.quadraticCurveTo(24, 0, 60, -40);
  fs(ctx, '#1b7f96', 6);
  ctx.font = '700 24px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#eaf6fa';
  ctx.fillText('LAGUNA', 112, 36);
  ctx.restore();
}

// corte de tierra: el pueblo de ahora arriba, el viejo enterrado al lado
function corteDosPueblos(ctx, W, H, y, t, opt = {}) {
  // tierra
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  fs(ctx, T.tierra, 0);
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.20)'; ctx.lineWidth = 4;
  for (let i = 1; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(0, y + i * 62); ctx.lineTo(W, y + i * 62); ctx.stroke(); }
  ctx.restore();
  // lo enterrado: techos y una verja asomando bajo tierra
  const k = opt.k == null ? 1 : opt.k;
  if (k > 0.02) {
    ctx.save(); ctx.globalAlpha = 0.34 + 0.4 * k;
    for (let i = 0; i < 3; i++) {
      const bx = 150 + i * 220, by = y + 150 + (i % 2) * 48;
      ctx.beginPath();
      ctx.moveTo(bx - 70, by); ctx.lineTo(bx, by - 46); ctx.lineTo(bx + 70, by); ctx.closePath();
      fs(ctx, '#6f6880', 5);
      ctx.beginPath(); rr(ctx, bx - 52, by, 104, 56, 4); fs(ctx, '#5c4a3c', 5);
    }
    ctx.restore();
  }
}

// siluetas hablando bajito en el patio
function siluetasHablando(ctx, xs, yBase, s, t, k) {
  if (k <= 0.01) return;
  ctx.save(); ctx.globalAlpha = 0.34 + 0.3 * k;
  xs.forEach((x, i) => {
    const sway = Math.sin(t * 1.4 + i) * 4;
    ctx.save(); ctx.translate(sway, 0);
    ctx.beginPath(); rr(ctx, x - 34 * s, yBase - 190 * s, 68 * s, 190 * s, 32 * s);
    fs(ctx, 'rgba(14,8,28,0.92)', 0);
    ctx.beginPath(); ell(ctx, x, yBase - 206 * s, 27 * s, 30 * s, 'rgba(14,8,28,0.92)', 0);
    ctx.restore();
  });
  ctx.restore();
}

// ondas de sonido saliendo de un punto
function ondasSonido(ctx, x, y, t, k, col) {
  if (k <= 0.01) return;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const ph = ((t * 0.55 + i / 3) % 1);
    ctx.globalAlpha = (1 - ph) * 0.75 * k;
    ctx.beginPath();
    ctx.arc(x, y, 40 + ph * 190, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.lineWidth = 9; ctx.strokeStyle = col || '#ffd84d'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 40 + ph * 190, Math.PI * 0.22, Math.PI * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}

// cama con un enfermo y un familiar al lado: la consecuencia de la regla
function camaEnfermo(ctx, x, yBase, s, t) {
  ctx.beginPath(); rr(ctx, x - 150 * s, yBase - 96 * s, 300 * s, 96 * s, 10 * s);
  fs(ctx, '#7a5a3c', 5.5 * s);
  ctx.beginPath(); rr(ctx, x - 150 * s, yBase - 128 * s, 300 * s, 40 * s, 12 * s);
  fs(ctx, '#d9d2c0', 5 * s);
  ctx.beginPath(); rr(ctx, x - 166 * s, yBase - 180 * s, 36 * s, 90 * s, 10 * s);
  fs(ctx, '#6b4a2c', 5 * s);
  // cabeza en la almohada
  ctx.beginPath(); ell(ctx, x - 104 * s, yBase - 146 * s, 30 * s, 26 * s, C.skin[2], 5 * s);
  ctx.beginPath(); ell(ctx, x - 150 * s, yBase - 146 * s, 28 * s, 20 * s, '#efe8da', 4.5 * s);
  // ojos cerrados
  ctx.save(); ctx.lineWidth = 3.4 * s; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
  for (const d of [-10, 2]) {
    ctx.beginPath(); ctx.arc(x - 104 * s + d * s, yBase - 150 * s, 7 * s, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  ctx.restore();
  // paño en la frente
  ctx.beginPath(); rr(ctx, x - 124 * s, yBase - 168 * s, 42 * s, 14 * s, 6 * s);
  fs(ctx, '#9fd0e4', 4 * s);
  // fiebre
  for (let i = 0; i < 2; i++) {
    const ph = (t * 0.6 + i / 2) % 1;
    ctx.save(); ctx.globalAlpha = (1 - ph) * 0.5;
    ctx.beginPath();
    ctx.moveTo(x - 104 * s, yBase - 176 * s - ph * 40 * s);
    ctx.quadraticCurveTo(x - 92 * s, yBase - 192 * s - ph * 40 * s, x - 104 * s, yBase - 208 * s - ph * 40 * s);
    ctx.lineWidth = 5 * s; ctx.strokeStyle = '#ffb04a'; ctx.stroke();
    ctx.restore();
  }
}

// puerta de calle cerrándose, con tranca
function puertaTrancada(ctx, x, yBase, s, k) {
  ctx.beginPath(); rr(ctx, x - 62 * s, yBase - 150 * s, 124 * s, 150 * s, 6 * s);
  fs(ctx, '#6b4a2c', 5.5 * s);
  ctx.save(); ctx.strokeStyle = 'rgba(28,16,48,0.3)'; ctx.lineWidth = 3 * s;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x - 56 * s + i * 28 * s, yBase - 146 * s);
    ctx.lineTo(x - 56 * s + i * 28 * s, yBase - 4 * s); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); ell(ctx, x + 40 * s, yBase - 76 * s, 7 * s, 7 * s, '#ffd84d', 4 * s);
  if (k > 0.02) {                                   // la tranca entrando
    ctx.save(); ctx.globalAlpha = Math.min(1, k);
    ctx.beginPath(); rr(ctx, x - 78 * s, yBase - 96 * s - (1 - k) * 30 * s, 156 * s, 20 * s, 6 * s);
    fs(ctx, '#8a5a32', 5 * s);
    ctx.restore();
  }
}

module.exports = {
  T, cieloNoche, cieloCiclon, cieloAmanecer, cieloDia,
  filaCasas, ayuntamiento, liceoFachada, verjaTubos, pisoPatio, canasta, mastilBandera,
  aulaInterior, pizarra, pupitre,
  yoel, mercedes, mercedesNina, profesora,
  cocinaInterior, fogon,
  espiralCiclon, mapaOviedo, corteDosPueblos,
  siluetasHablando, ondasSonido, camaEnfermo, puertaTrancada,
};
