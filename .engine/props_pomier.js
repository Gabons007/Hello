'use strict';
// Props para el dato del 29/12/2026 — las pictografias de las Cuevas del Pomier
// (San Cristobal). Arte rupestre taino, cueva, cantera de caliza y cordon militar.
const A = require('./art.js');
const { C, rr, fs, ell } = A;
const OUT = A.OUT;

const ROCK = '#5c4a6b', ROCK2 = '#41334f', ROCK3 = '#2a2036';
const OCRE = '#c9743a', CARBON = '#2a1c2c', OCRE2 = '#e09a52';
const CALIZA = '#d9cdb4', CALIZA2 = '#b8aa8c';

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

// ---------------------------------------------------------- cueva
function cuevaFondo(ctx, W, H, opt = {}) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [
    [0, opt.top || '#20172e'], [0.5, '#2b2140'], [1, opt.bot || '#140e20'],
  ]);
  ctx.fillRect(0, 0, W, H);
  // boveda de roca: arco superior irregular
  ctx.beginPath();
  ctx.moveTo(-20, -20);
  ctx.lineTo(W + 20, -20);
  ctx.lineTo(W + 20, 150);
  ctx.quadraticCurveTo(W * 0.78, 205, W * 0.6, 168);
  ctx.quadraticCurveTo(W * 0.44, 132, W * 0.3, 190);
  ctx.quadraticCurveTo(W * 0.14, 238, -20, 176);
  ctx.closePath();
  fs(ctx, ROCK3, 0);
  // manchas de humedad
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 7; i++) {
    const x = ((i * 137) % (W - 80)) + 40, y = 250 + ((i * 211) % 700);
    ell(ctx, x, y, 48 + (i % 3) * 22, 20 + (i % 2) * 12, 'rgba(90,70,120,0.35)', 0);
  }
  ctx.globalAlpha = 1;
}

function estalactita(ctx, x, yTop, len, w) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, yTop);
  ctx.lineTo(x + w / 2, yTop);
  ctx.quadraticCurveTo(x + w * 0.22, yTop + len * 0.7, x, yTop + len);
  ctx.quadraticCurveTo(x - w * 0.22, yTop + len * 0.7, x - w / 2, yTop);
  ctx.closePath();
  fs(ctx, ROCK2, 4);
}

// boca de cueva vista desde fuera (hueco oscuro en la ladera)
function bocaCueva(ctx, x, yBase, s, opt = {}) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-86, 0);
  ctx.quadraticCurveTo(-96, -118, -26, -150);
  ctx.quadraticCurveTo(44, -176, 80, -112);
  ctx.quadraticCurveTo(100, -56, 86, 0);
  ctx.closePath();
  fs(ctx, opt.fill || '#160f22', opt.lw == null ? 6 : opt.lw);
  if (opt.glow) {
    const g = ctx.createRadialGradient(0, -70, 8, 0, -70, 120);
    g.addColorStop(0, `rgba(255,208,120,${opt.glow})`);
    g.addColorStop(1, 'rgba(255,208,120,0)');
    ctx.fillStyle = g; ctx.fill();
  }
  ctx.restore();
}

// hueco luminoso visto DESDE DENTRO (la salida)
function salidaLuz(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 190);
  g.addColorStop(0, 'rgba(255,236,186,0.95)');
  g.addColorStop(0.45, 'rgba(255,214,140,0.42)');
  g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.beginPath();
  ctx.moveTo(-74, 96);
  ctx.quadraticCurveTo(-92, -40, -16, -96);
  ctx.quadraticCurveTo(58, -116, 82, -26);
  ctx.quadraticCurveTo(96, 50, 72, 96);
  ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.restore();
}

function cerro(ctx, x, yBase, w, h, col, bocas) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, yBase);
  ctx.quadraticCurveTo(x - w * 0.26, yBase - h, x + w * 0.04, yBase - h * 0.94);
  ctx.quadraticCurveTo(x + w * 0.3, yBase - h * 0.88, x + w / 2, yBase);
  ctx.closePath();
  fs(ctx, col || '#3f5a4a', 5);
  if (bocas) for (const b of bocas) bocaCueva(ctx, x + b[0], yBase - b[1], b[2] || 0.3, { lw: 4 });
}

// ---------------------------------------------------------- pictografias
// glifos inspirados en el arte rupestre antillano, dibujados con trazo de ocre
function picto(ctx, kind, x, y, s, col, prog) {
  const p = prog == null ? 1 : Math.max(0, Math.min(1, prog));
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha = p;
  ctx.strokeStyle = col || OCRE; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.lineJoin = 'round'; ctx.fillStyle = col || OCRE;
  if (kind === 'cara') {                       // rostro de ojos grandes
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-13, -8, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(13, -8, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 8, 15, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else if (kind === 'sol') {                 // circulo con rayos
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 27, Math.sin(a) * 27);
      ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40);
      ctx.stroke();
    }
  } else if (kind === 'ave') {
    ctx.beginPath();
    ctx.moveTo(-38, 6); ctx.quadraticCurveTo(-16, -22, 0, 2);
    ctx.quadraticCurveTo(16, -22, 38, 6); ctx.stroke();
  } else if (kind === 'figura') {               // figura humana esquematica
    ctx.beginPath(); ctx.arc(0, -30, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(22, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(-18, 48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(18, 48); ctx.stroke();
  } else if (kind === 'espiral') {
    ctx.beginPath();
    for (let i = 0; i <= 56; i++) {
      const a = (i / 56) * Math.PI * 4.2, r = 3 + i * 0.62;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke();
  } else if (kind === 'pez') {
    ctx.beginPath();
    ctx.moveTo(-30, 0); ctx.quadraticCurveTo(0, -20, 26, 0);
    ctx.quadraticCurveTo(0, 20, -30, 0); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(42, -13); ctx.lineTo(42, 13);
    ctx.closePath(); ctx.stroke();
  } else if (kind === 'mano') {
    ctx.beginPath(); rr(ctx, -14, -4, 28, 32, 9); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-11 + i * 7.3, -4); ctx.lineTo(-13 + i * 8.6, -30);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-14, 6); ctx.lineTo(-32, -8); ctx.stroke();
  } else if (kind === 'rana') {
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
    for (const sg of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sg * 15, -8); ctx.lineTo(sg * 34, -24); ctx.lineTo(sg * 30, -2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sg * 14, 10); ctx.lineTo(sg * 34, 24); ctx.lineTo(sg * 28, 6);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// panel de roca con un conjunto de glifos; reveal 0..1 los va encendiendo
const SET = [
  ['cara', -148, -96, 1.0], ['sol', -36, -118, 1.0], ['figura', 74, -92, 1.05],
  ['espiral', 172, -104, 0.95], ['ave', -156, 14, 1.05], ['pez', -34, 22, 1.0],
  ['rana', 78, 20, 1.0], ['mano', 180, 10, 1.0], ['figura', -108, 120, 0.9],
  ['cara', 24, 126, 0.85], ['sol', 142, 124, 0.8],
];

function muroPicto(ctx, x, y, s, reveal, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (opt.panel !== false) {
    ctx.beginPath();
    ctx.moveTo(-246, -150);
    ctx.quadraticCurveTo(-200, -214, -96, -196);
    ctx.quadraticCurveTo(10, -234, 108, -198);
    ctx.quadraticCurveTo(216, -222, 248, -138);
    ctx.quadraticCurveTo(276, -30, 240, 62);
    ctx.quadraticCurveTo(268, 150, 182, 192);
    ctx.quadraticCurveTo(58, 230, -62, 198);
    ctx.quadraticCurveTo(-186, 224, -234, 142);
    ctx.quadraticCurveTo(-274, 10, -246, -150);
    ctx.closePath();
    fs(ctx, opt.rock || ROCK, 6);
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-230 + i * 22, -180 + i * 70);
      ctx.quadraticCurveTo(0, -150 + i * 78, 226 - i * 16, -176 + i * 66);
      ctx.lineWidth = 4; ctx.strokeStyle = ROCK2; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const n = SET.length;
  for (let i = 0; i < n; i++) {
    const [k, gx, gy, gs] = SET[i];
    const pr = Math.max(0, Math.min(1, reveal * n - i));
    picto(ctx, k, gx, gy, gs, opt.col || OCRE, pr);
  }
  ctx.restore();
}

// ---------------------------------------------------------- luz
function haz(ctx, x, y, ang, len, spread, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const g = ctx.createLinearGradient(0, 0, len, 0);
  g.addColorStop(0, `rgba(255,232,170,${alpha == null ? 0.42 : alpha})`);
  g.addColorStop(1, 'rgba(255,232,170,0)');
  ctx.beginPath();
  ctx.moveTo(0, -10); ctx.lineTo(len, -spread); ctx.lineTo(len, spread); ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
  ctx.restore();
}

function antorcha(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); rr(ctx, -7, 0, 14, 72, 6); fs(ctx, '#7a5330', 5);
  const f = 1 + Math.sin(t * 9) * 0.12;
  ctx.save(); ctx.scale(f, f);
  ell(ctx, 0, -22, 17, 29, '#ffb43c', 0);
  ell(ctx, 0, -26, 9, 18, '#ffe9a0', 0);
  ctx.restore();
  const g = ctx.createRadialGradient(0, -22, 6, 0, -22, 150);
  g.addColorStop(0, 'rgba(255,190,90,0.5)');
  g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -22, 150, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function linterna(ctx, x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang || 0); ctx.scale(s, s);
  ctx.beginPath(); rr(ctx, -34, -11, 56, 22, 7); fs(ctx, '#3d4f6b', 5);
  ctx.beginPath(); rr(ctx, 20, -15, 16, 30, 5); fs(ctx, '#cfd6e3', 5);
  ctx.restore();
}

// ---------------------------------------------------------- 2025: cordon
function soldado(ctx, x, yBase, s, t, opt = {}) {
  A.person(ctx, {
    x, y: yBase, s, t,
    shirt: opt.shirt || '#4d5b3a', pants: opt.pants || '#3c4730',
    skin: opt.skin || C.skin[2], shoe: '#2b2a24',
    pose: opt.pose || 'stand', mood: opt.mood || 'calm', hairStyle: 'short',
  });
  // boina/gorra
  const headY = yBase - (86 + 92 + 14) * s - 58 * s + 30 * s;
  ctx.save(); ctx.translate(x, headY - 30 * s);
  ctx.beginPath(); rr(ctx, -34 * s, -16 * s, 68 * s, 24 * s, 11 * s);
  fs(ctx, '#3c4730', 5 * s);
  ctx.beginPath(); rr(ctx, -6 * s, 4 * s, 44 * s, 10 * s, 5 * s);
  fs(ctx, '#2f3826', 4.5 * s);
  ctx.restore();
}

function cinta(ctx, x, y, w, text, t) {
  const sag = 14;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x, y + sag + Math.sin(t * 1.6) * 3, x + w / 2, y);
  ctx.lineTo(x + w / 2, y + 44);
  ctx.quadraticCurveTo(x, y + sag + 44 + Math.sin(t * 1.6) * 3, x - w / 2, y + 44);
  ctx.closePath();
  fs(ctx, '#e8c53a', 5);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + 44); ctx.lineTo(x - w / 2, y + 44); ctx.closePath();
  ctx.clip();
  ctx.font = '700 26px Poppins'; ctx.fillStyle = '#2a1c2c';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const step = ctx.measureText(text).width + 56;
  for (let i = -1; i * step < w + step; i++) ctx.fillText(text, x - w / 2 + 16 + i * step, y + 24);
  ctx.restore();
  ctx.restore();
}

function valla(ctx, x, yBase, s) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  for (const dx of [-70, 70]) {
    ctx.beginPath(); rr(ctx, dx - 7, -120, 14, 120, 5); fs(ctx, '#8d93a0', 5);
  }
  for (const dy of [-112, -72, -32]) {
    ctx.beginPath(); rr(ctx, -74, dy, 148, 13, 6); fs(ctx, '#a8aeba', 5);
  }
  ctx.restore();
}

// ---------------------------------------------------------- cantera
function cantera(ctx, W, G, t) {
  // terrazas de caliza cortadas a escalon
  for (let i = 0; i < 3; i++) {
    const y = G - 150 + i * 56, x0 = 90 + i * 54;
    ctx.beginPath();
    ctx.moveTo(x0, y); ctx.lineTo(W - 40, y);
    ctx.lineTo(W - 40, y + 56); ctx.lineTo(x0 - 54, y + 56); ctx.closePath();
    fs(ctx, i % 2 ? CALIZA2 : CALIZA, 5);
  }
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 9; i++) {
    const x = 120 + ((i * 97) % (W - 200)), y = G - 140 + ((i * 53) % 150);
    ell(ctx, x, y, 16 + (i % 3) * 7, 9 + (i % 2) * 4, '#9c8f72', 0);
  }
  ctx.globalAlpha = 1;
}

function excavadora(ctx, x, yBase, s, t, dig) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  // orugas
  ctx.beginPath(); rr(ctx, -96, -44, 192, 44, 20); fs(ctx, '#3a3f49', 5.5);
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(-74 + i * 30, -22, 10, 0, Math.PI * 2); fs(ctx, '#5a616e', 4);
  }
  // cuerpo
  ctx.beginPath(); rr(ctx, -74, -128, 130, 86, 14); fs(ctx, '#e0a52c', 6);
  ctx.beginPath(); rr(ctx, -58, -116, 50, 44, 8); fs(ctx, '#6fa7c4', 5);
  // brazo
  const a1 = -0.95 + dig * 0.42, a2 = 1.25 - dig * 0.55;
  ctx.save(); ctx.translate(48, -104); ctx.rotate(a1);
  ctx.beginPath(); rr(ctx, 0, -12, 128, 26, 11); fs(ctx, '#e0a52c', 6);
  ctx.translate(128, 0); ctx.rotate(a2);
  ctx.beginPath(); rr(ctx, 0, -10, 92, 21, 9); fs(ctx, '#c88f22', 6);
  // cazo
  ctx.translate(92, 0); ctx.rotate(0.5 + dig * 0.9);
  ctx.beginPath();
  ctx.moveTo(0, -22); ctx.lineTo(40, -26); ctx.lineTo(52, 20);
  ctx.quadraticCurveTo(18, 34, -2, 16); ctx.closePath();
  fs(ctx, '#8d939e', 6);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(44 + i * 2, 18 - i * 10); ctx.lineTo(60, 12 - i * 10); ctx.lineTo(44, 8 - i * 10);
    ctx.closePath(); fs(ctx, '#6d737e', 0);
  }
  ctx.restore();
  ctx.restore();
}

function polvo(ctx, x, y, s, t, n) {
  ctx.save();
  for (let i = 0; i < (n || 6); i++) {
    const ph = (t * 0.6 + i * 0.37) % 1;
    const r = (22 + i * 9) * s * (0.6 + ph * 1.5);
    ctx.globalAlpha = 0.34 * (1 - ph);
    ell(ctx, x + (i - 3) * 26 * s + Math.sin(t + i) * 12, y - ph * 90 * s, r, r * 0.72, '#cfc3a6', 0);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------- obra de 2003
// barandilla metalica de visitantes, en primer plano y de lado a lado
function barandilla(ctx, W, yBase, s) {
  ctx.save(); ctx.scale(1, 1);
  const top = yBase - 150 * s;
  for (let i = 0; i < 6; i++) {
    const x = 20 + i * ((W - 40) / 5);
    ctx.beginPath(); rr(ctx, x - 8 * s, top, 16 * s, 150 * s, 6 * s); fs(ctx, '#848c9b', 5);
  }
  for (const dy of [0, 54 * s]) {
    ctx.beginPath(); rr(ctx, -10, top + dy, W + 20, 18 * s, 8 * s); fs(ctx, '#a3abb9', 5);
  }
  // tablones del suelo de la pasarela
  ctx.beginPath(); rr(ctx, -10, yBase, W + 20, 40 * s, 8 * s); fs(ctx, '#7b838f', 5);
  ctx.restore();
}

// marca de dano sobre una pintura: raspado que borra parte del glifo
function rayon(ctx, x, y, s, prog) {
  const p = Math.max(0, Math.min(1, prog));
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha = 0.92 * p;
  ctx.beginPath();
  ctx.moveTo(-96, -52);
  ctx.quadraticCurveTo(-14, -78, 86, -32);
  ctx.quadraticCurveTo(98, 24, 46, 58);
  ctx.quadraticCurveTo(-42, 76, -102, 26);
  ctx.closePath();
  fs(ctx, ROCK, 0);
  ctx.globalAlpha = p;
  ctx.strokeStyle = '#9b8bb0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(-88 + i * 7, -38 + i * 17); ctx.lineTo(74 - i * 6, -50 + i * 19);
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function bote(ctx, x, y, s, col) {          // cuenco de pigmento
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI); ctx.closePath();
  fs(ctx, '#8a6a44', 5);
  ell(ctx, 0, 0, 26, 8, col || OCRE, 4);
  ctx.restore();
}

module.exports = {
  ROCK, ROCK2, ROCK3, OCRE, OCRE2, CARBON, CALIZA, CALIZA2,
  cuevaFondo, estalactita, bocaCueva, salidaLuz, cerro,
  picto, muroPicto, haz, antorcha, linterna,
  soldado, cinta, valla, cantera, excavadora, polvo,
  barandilla, rayon, bote,
};
