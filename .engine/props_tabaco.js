'use strict';
// Decorados propios del dato del Panteón Nacional: iglesia jesuita, pacas de
// tabaco, teatro y oficinas. Mismo lenguaje plano que props.js / props_colonial.js.
const { C, rr, fs, ell, OUT } = require('./art.js');
const P = require('./props.js');
const PC = require('./props_colonial.js');

const TAB = '#9c7336';
const TAB2 = '#7d5a28';
const TAB3 = '#b88d4a';
const HOJA = '#8f7a33';

// ------------------------------------------------------------ tabaco
// paca de hojas atada con cuerdas
function paca(ctx, x, yBase, s, opt = {}) {
  const w = 150 * s, h = 96 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 10 * s);
  fs(ctx, opt.col || TAB, 5.5);
  // hojas asomando por arriba
  ctx.save();
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 10 * s); ctx.clip();
  ctx.strokeStyle = 'rgba(60,40,12,0.42)'; ctx.lineWidth = 3;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + (w * i) / 5, yBase - h);
    ctx.lineTo(x - w / 2 + (w * i) / 5 - 8 * s, yBase);
    ctx.stroke();
  }
  ctx.restore();
  // cuerdas
  ctx.strokeStyle = '#5d4320'; ctx.lineWidth = 6 * s;
  for (const f of [0.3, 0.68]) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yBase - h + h * f);
    ctx.lineTo(x + w / 2, yBase - h + h * f);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5d4320'; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(x, yBase - h); ctx.lineTo(x, yBase); ctx.stroke();
}

// pila de pacas; n alto, base en yBase
function pilaPacas(ctx, x, yBase, s, n, opt = {}) {
  for (let i = 0; i < n; i++) {
    const off = (i % 2 ? 1 : -1) * 9 * s;
    paca(ctx, x + off, yBase - i * 94 * s, s, { col: i % 2 ? TAB : TAB3 });
  }
  if (opt.label) P.labelChip(ctx, opt.label, x, yBase - n * 94 * s - 44 * s, { size: 26 });
}

// hoja de tabaco suelta, cayendo
function hoja(ctx, x, y, s, rot, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.quadraticCurveTo(30, -16, 24, 20);
  ctx.quadraticCurveTo(12, 44, 0, 48);
  ctx.quadraticCurveTo(-12, 44, -24, 20);
  ctx.quadraticCurveTo(-30, -16, 0, -42);
  fs(ctx, col || HOJA, 4.5);
  ctx.strokeStyle = 'rgba(40,28,8,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(0, 44); ctx.stroke();
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(0, i * 14 + 4);
    ctx.lineTo(18 * (i % 2 ? 1 : -1), i * 14 + 18);
    ctx.stroke();
  }
  ctx.restore();
}

// lluvia lenta de hojas
function hojasCayendo(ctx, W, H, t, n, seed) {
  seed = seed || 1;
  for (let i = 0; i < n; i++) {
    const r = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
    const fr = r - Math.floor(r);
    const x = 40 + fr * (W - 80);
    const sp = 42 + fr * 46;
    const y = ((t * sp + fr * H * 2) % (H + 180)) - 90;
    hoja(ctx, x, y, 0.5 + fr * 0.38, Math.sin(t * 1.1 + i) * 0.7, fr > 0.5 ? HOJA : '#a08a3e');
  }
}

// ------------------------------------------------------------ iglesia
// altar jesuita con retablo y velas
function altar(ctx, x, yBase, s, t, opt = {}) {
  const w = 230 * s, h = 250 * s;
  // retablo
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 8 * s);
  fs(ctx, opt.col || '#5a4883', 6);
  // hornacina
  ctx.beginPath();
  ctx.moveTo(x - 58 * s, yBase - 56 * s);
  ctx.lineTo(x - 58 * s, yBase - h + 86 * s);
  ctx.quadraticCurveTo(x, yBase - h + 16 * s, x + 58 * s, yBase - h + 86 * s);
  ctx.lineTo(x + 58 * s, yBase - 56 * s);
  ctx.closePath();
  fs(ctx, '#3a2d63', 5);
  // monograma IHS
  ctx.font = `700 ${44 * s}px Poppins`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 8 * s; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
  ctx.strokeText('IHS', x, yBase - h / 2 - 10 * s);
  ctx.fillStyle = PC.GOLD; ctx.fillText('IHS', x, yBase - h / 2 - 10 * s);
  // mesa de altar
  ctx.beginPath(); rr(ctx, x - w * 0.62, yBase - 52 * s, w * 1.24, 22 * s, 6 * s);
  fs(ctx, '#6a5694', 5);
  ctx.beginPath(); rr(ctx, x - w * 0.46, yBase - 30 * s, w * 0.92, 30 * s, 5 * s);
  fs(ctx, '#4a3b73', 5);
  // velas
  for (const sgn of [-1, 1]) {
    const cx = x + sgn * 84 * s;
    ctx.beginPath(); rr(ctx, cx - 7 * s, yBase - 96 * s, 14 * s, 46 * s, 5 * s);
    fs(ctx, C.cream, 4);
    PC.llama(ctx, cx, yBase - 96 * s, 0.5 * s, t, 1);
  }
}

// jesuita con sotana; y = pies
function jesuita(ctx, o) {
  const { x, y, s = 1 } = o;
  const t = o.t || 0;
  const A = require('./art.js');
  ell(ctx, x, y + 4 * s, 48 * s, 12 * s, 'rgba(28,16,48,0.25)', 0);
  // sotana
  ctx.beginPath();
  ctx.moveTo(x - 32 * s, y - 180 * s);
  ctx.lineTo(x - 56 * s, y);
  ctx.lineTo(x + 56 * s, y);
  ctx.lineTo(x + 32 * s, y - 180 * s);
  ctx.closePath();
  fs(ctx, o.col || '#2b2448', 5.5);
  // fajín
  ctx.beginPath(); rr(ctx, x - 36 * s, y - 128 * s, 72 * s, 16 * s, 6 * s);
  fs(ctx, '#1d1838', 4);
  // brazos
  for (const sgn of [-1, 1]) {
    ctx.save();
    ctx.translate(x + sgn * 30 * s, y - 166 * s);
    ctx.rotate(sgn * (o.pose === 'open' ? 0.5 : 0.18));
    ctx.beginPath(); rr(ctx, -10 * s, 0, 20 * s, 74 * s, 10 * s);
    fs(ctx, o.col || '#2b2448', 5);
    ell(ctx, 0, 76 * s, 11 * s, 11 * s, o.skin || C.skin[0], 4.5 * s);
    ctx.restore();
  }
  // cuello blanco
  ctx.beginPath(); rr(ctx, x - 14 * s, y - 192 * s, 28 * s, 16 * s, 4 * s);
  fs(ctx, C.white, 4);
  A.head(ctx, { x, y: y - 228 * s, s: s * 0.92, skin: o.skin || C.skin[0], hair: '#2a1c22', mood: o.mood || 'calm', hairStyle: 'bald' });
}

// ------------------------------------------------------------ teatro
function teatro(ctx, W, yBase, t, opt = {}) {
  const open = opt.open == null ? 0.62 : opt.open;
  // escenario al fondo
  ctx.beginPath(); rr(ctx, 60, yBase - 330, W - 120, 330, 8);
  fs(ctx, '#241a46', 6);
  // tablas del escenario
  ctx.beginPath(); rr(ctx, 30, yBase, W - 60, 40, 6);
  fs(ctx, '#8a5a32', 5);
  ctx.strokeStyle = 'rgba(40,24,10,0.45)'; ctx.lineWidth = 3;
  for (let i = 1; i < 8; i++) {
    ctx.beginPath(); ctx.moveTo(30 + ((W - 60) * i) / 8, yBase);
    ctx.lineTo(30 + ((W - 60) * i) / 8, yBase + 40); ctx.stroke();
  }
  // bambalina
  ctx.beginPath(); rr(ctx, 40, yBase - 360, W - 80, 70, 8);
  fs(ctx, '#8e2338', 6);
  // cortinas
  for (const sgn of [-1, 1]) {
    const cw = (W / 2 - 60) * open + 70;
    const x0 = sgn < 0 ? 50 : W - 50 - cw;
    ctx.beginPath();
    ctx.moveTo(x0, yBase - 300);
    ctx.lineTo(x0 + cw, yBase - 300);
    ctx.quadraticCurveTo(x0 + cw - 18, yBase - 150, x0 + cw, yBase);
    ctx.lineTo(x0, yBase);
    ctx.closePath();
    fs(ctx, '#a62b42', 6);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x0, yBase - 300); ctx.lineTo(x0 + cw, yBase - 300);
    ctx.lineTo(x0 + cw, yBase); ctx.lineTo(x0, yBase); ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = 'rgba(70,12,24,0.5)'; ctx.lineWidth = 5;
    for (let i = 0; i < 7; i++) {
      const px = x0 + 14 + (cw * i) / 7;
      ctx.beginPath(); ctx.moveTo(px, yBase - 300); ctx.lineTo(px - 6, yBase); ctx.stroke();
    }
    ctx.restore();
  }
  // candilejas
  for (let i = 0; i < 7; i++) {
    const cx = 90 + ((W - 180) * i) / 6;
    ctx.save();
    ctx.shadowColor = 'rgba(255,205,110,0.8)'; ctx.shadowBlur = 26;
    ell(ctx, cx, yBase + 14, 13, 13, '#ffd27a', 4);
    ctx.restore();
  }
}

// ------------------------------------------------------------ oficinas
function escritorio(ctx, x, yBase, s, opt = {}) {
  const w = 240 * s, h = 24 * s;
  // tablero
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - 120 * s, w, h, 6 * s);
  fs(ctx, '#8a5a32', 5);
  // patas
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); rr(ctx, x + sgn * (w / 2 - 26 * s) - 9 * s, yBase - 100 * s, 18 * s, 100 * s, 5 * s);
    fs(ctx, '#6d4525', 5);
  }
  // pilas de papel
  for (let i = 0; i < (opt.pilas || 2); i++) {
    const px = x - 60 * s + i * 78 * s;
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      rr(ctx, px - 32 * s + (k % 2 ? 3 : -3) * s, yBase - 132 * s - k * 9 * s, 64 * s, 10 * s, 2 * s);
      fs(ctx, k % 2 ? '#efe3c6' : C.cream, 2.5);
    }
  }
  // tintero
  ctx.beginPath(); rr(ctx, x + w / 2 - 44 * s, yBase - 150 * s, 26 * s, 30 * s, 5 * s);
  fs(ctx, '#2d2350', 4);
}

// sello de lacre / cuño
function sello(ctx, x, y, s, texto) {
  ctx.save();
  ctx.shadowColor = 'rgba(180,40,40,0.5)'; ctx.shadowBlur = 16;
  ell(ctx, x, y, 44 * s, 44 * s, '#b2333a', 5);
  ctx.restore();
  ell(ctx, x, y, 32 * s, 32 * s, 'rgba(255,255,255,0.14)', 3.5);
  if (texto) {
    ctx.font = `700 ${22 * s}px Poppins`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe2c6';
    ctx.fillText(texto, x, y + 1);
  }
}

// cédula real: documento con sello y renglones
function cedulaReal(ctx, x, y, s, opt = {}) {
  const w = 230 * s, h = 300 * s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(opt.rot || -0.05);
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 8 * s);
  fs(ctx, C.cream, 5.5);
  ctx.strokeStyle = 'rgba(60,44,20,0.45)'; ctx.lineWidth = 4 * s;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 26 * s, -h / 2 + 58 * s + i * 26 * s);
    ctx.lineTo(w / 2 - (i === 6 ? 86 : 26) * s, -h / 2 + 58 * s + i * 26 * s);
    ctx.stroke();
  }
  ctx.restore();
  sello(ctx, x + w * 0.26, y + h * 0.3, s, null);
}

module.exports = {
  TAB, TAB2, TAB3, HOJA,
  paca, pilaPacas, hoja, hojasCayendo,
  altar, jesuita, teatro, escritorio, sello, cedulaReal,
};
