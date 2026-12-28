'use strict';
// Andrea, la de Moca — props propios de la PARTE 4.
// El sereno del cementerio, su farol, el campo de estacas de Los Casabes,
// el libro de registro y el nicho numerado.
const A = require('./art.js');
const { C, rr, fs, ell } = A;

// ------------------------------------------------------- farol de mano
// Farol de querosén colgando de un asa. t anima la llama.
function farol(ctx, x, y, s, t, opt = {}) {
  const k = opt.k == null ? 1 : opt.k;
  // asa
  ctx.strokeStyle = '#6b6476'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y - 44 * s, 20 * s, Math.PI, 0);
  ctx.stroke();
  // cuerpo del farol
  ctx.beginPath(); rr(ctx, x - 22 * s, y - 44 * s, 44 * s, 14 * s, 5 * s);
  fs(ctx, '#8c8498', 4.5 * s);
  ctx.beginPath(); rr(ctx, x - 19 * s, y - 32 * s, 38 * s, 50 * s, 8 * s);
  fs(ctx, 'rgba(255,226,160,0.42)', 4.5 * s);
  ctx.beginPath(); rr(ctx, x - 24 * s, y + 16 * s, 48 * s, 13 * s, 5 * s);
  fs(ctx, '#8c8498', 4.5 * s);
  // llama
  const fl = 1 + Math.sin(t * 8.5 + x * 0.05) * 0.18;
  ctx.save();
  ctx.shadowColor = `rgba(255,196,84,${0.95 * k})`; ctx.shadowBlur = 38 * s;
  ell(ctx, x, y - 6 * s, 8 * s, 14 * s * fl, '#ffd84d', 0);
  ctx.restore();
  // halo en el suelo
  if (opt.halo !== false) {
    ctx.save();
    ctx.globalAlpha = 0.16 * k;
    const g = ctx.createRadialGradient(x, y - 6 * s, 4, x, y - 6 * s, 210 * s);
    g.addColorStop(0, '#ffdd92'); g.addColorStop(1, 'rgba(255,221,146,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - 6 * s, 210 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// ---------------------------------------------------------- el sereno
// Hombre mayor que cuida el cementerio de noche: gorra, chaleco gris,
// bigote cano y farol en la mano. Se distingue del papá (camisa azul
// oscura) y del curandero (sombrero de cana y barba blanca).
function sereno(ctx, o) {
  const { x, y } = o;
  const s = o.s || 1;
  const t = o.t || 0;
  A.person(ctx, {
    x, y, s: s * 0.97, t,
    shirt: '#4c4a58', pants: '#2e2b3c', skin: C.skin[2],
    hair: '#cfc7bd', shoe: '#231c2c',
    pose: o.pose || 'stand', flip: o.flip, mood: o.mood || 'calm',
  });
  const hs = s * 0.97;
  const hy = y - 86 * hs - 92 * hs - 42 * hs;
  // gorra
  ctx.beginPath(); rr(ctx, x - 33 * hs, hy - 54 * hs, 66 * hs, 30 * hs, 13 * hs);
  fs(ctx, '#3b3850', 5 * hs);
  ctx.beginPath();
  ctx.ellipse(x + (o.flip ? -16 : 16) * hs, hy - 26 * hs, 36 * hs, 10 * hs, 0, 0, Math.PI * 2);
  fs(ctx, '#2d2a40', 4.5 * hs);
  // bigote cano
  ctx.beginPath(); rr(ctx, x - 20 * hs, hy + 16 * hs, 40 * hs, 11 * hs, 5 * hs);
  fs(ctx, '#ded8cc', 0);
  // farol en la mano
  if (o.farol !== false) {
    const fx = x + (o.flip ? -1 : 1) * 60 * hs;
    farol(ctx, fx, y - 96 * hs, hs * 0.95, t, { halo: o.halo });
  }
}

// ------------------------------------- hilera de estacas (Los Casabes)
// Filas de estacas de madera clavadas en la tierra, sin nombre y sin cruz.
// n = cuántas por fila, filas = cuántas filas en profundidad.
function campoEstacas(ctx, W, yBase, opt = {}) {
  const filas = opt.filas || 4;
  const n = opt.n || 7;
  for (let r = filas - 1; r >= 0; r--) {
    const prof = r / Math.max(filas - 1, 1);           // 0 = delante
    const s = (opt.s || 1) * (1 - prof * 0.55);
    const y = yBase - prof * (opt.sep || 86);
    const lum = 1 - prof * 0.42;
    const col = `rgba(${Math.round(122 * lum + 24)},${Math.round(98 * lum + 20)},${Math.round(72 * lum + 24)},1)`;
    const off = (r % 2) * (W / n / 2);
    for (let i = 0; i < n; i++) {
      const x = off + (i + 0.5) * (W / n) + (opt.jitter ? Math.sin(i * 3.1 + r) * 9 : 0);
      // montículo
      ell(ctx, x, y, 26 * s, 8 * s, `rgba(74,47,36,${0.75 * lum})`, 0);
      // estaca
      ctx.save();
      ctx.translate(x, y); ctx.rotate(Math.sin(i * 2.7 + r * 1.3) * 0.08); ctx.translate(-x, -y);
      ctx.beginPath(); rr(ctx, x - 7 * s, y - 72 * s, 14 * s, 72 * s, 4 * s);
      fs(ctx, col, 4 * s * (0.6 + 0.4 * lum));
      ctx.restore();
    }
  }
}

// ----------------------------------------- libro de registro del cementerio
// Libro abierto con renglones; el renglón del nombre, en blanco.
function libroRegistro(ctx, x, y, s, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(opt.rot || -0.04);
  const w = 420 * s, h = 280 * s;
  // tapa
  ctx.beginPath(); rr(ctx, -w / 2 - 10 * s, -h / 2 - 8 * s, w + 20 * s, h + 16 * s, 12 * s);
  fs(ctx, '#5c3a2e', 5.5 * s);
  // páginas
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 8 * s);
  fs(ctx, '#f1e8d4', 5 * s);
  // lomo
  ctx.strokeStyle = 'rgba(28,16,48,0.45)'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(0, -h / 2 + 10 * s); ctx.lineTo(0, h / 2 - 10 * s); ctx.stroke();
  // renglones
  ctx.strokeStyle = 'rgba(28,16,48,0.22)'; ctx.lineWidth = 2.6 * s;
  for (let i = 0; i < 6; i++) {
    const ly = -h / 2 + 56 * s + i * 34 * s;
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sgn * 22 * s, ly);
      ctx.lineTo(sgn * (w / 2 - 22 * s), ly);
      ctx.stroke();
    }
  }
  // garabatos de escritura en casi todos los renglones
  ctx.strokeStyle = 'rgba(40,28,60,0.72)'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    if (i === (opt.vacio == null ? 3 : opt.vacio)) continue;
    const ly = -h / 2 + 50 * s + i * 34 * s;
    for (const sgn of [-1, 1]) {
      const x0 = sgn > 0 ? 30 * s : -(w / 2 - 30 * s);
      const len = (w / 2 - 70 * s) * (0.55 + ((i * 7 + (sgn > 0 ? 3 : 5)) % 5) / 10);
      ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(x0 + len, ly); ctx.stroke();
    }
  }
  // el renglón vacío, resaltado
  if (opt.resalta !== false) {
    const i = opt.vacio == null ? 3 : opt.vacio;
    const ly = -h / 2 + 50 * s + i * 34 * s;
    ctx.save();
    ctx.shadowColor = 'rgba(255,216,77,0.9)'; ctx.shadowBlur = 24;
    ctx.beginPath(); rr(ctx, 22 * s, ly - 16 * s, w / 2 - 48 * s, 28 * s, 6 * s);
    ctx.lineWidth = 4 * s; ctx.strokeStyle = 'rgba(255,216,77,0.95)'; ctx.stroke();
    ctx.restore();
    // en su lugar, un número
    if (opt.numero) {
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.round(24 * s)}px Poppins`;
      ctx.fillStyle = '#8c3a34';
      ctx.fillText(opt.numero, 34 * s, ly - 2 * s);
      ctx.textAlign = 'center';
    }
  }
  ctx.restore();
}

// -------------------------------------------- nicho con número, sin nombre
function nichoNumerado(ctx, x, y, s, numero, opt = {}) {
  const w = 190 * s, h = 120 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 10 * s);
  fs(ctx, opt.col || '#b9b2a4', 5 * s);
  ctx.beginPath(); rr(ctx, x - w / 2 + 14 * s, y - h / 2 + 14 * s, w - 28 * s, h - 28 * s, 6 * s);
  fs(ctx, '#d9d2c2', 4 * s);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(40 * s)}px Poppins`;
  ctx.fillStyle = '#3a2c20';
  ctx.fillText(numero, x, y + 2 * s);
  if (opt.glow) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,216,77,0.85)'; ctx.shadowBlur = 26;
    ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 10 * s);
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,216,77,0.9)'; ctx.stroke();
    ctx.restore();
  }
}

// ------------------------------- camino de tierra hacia el cementerio, de noche
function caminoNoche(ctx, W, H, hor, opt = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#120a26'); g.addColorStop(0.55, '#1d1338'); g.addColorStop(1, '#2a1a3e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // luna
  if (opt.luna !== false) {
    ctx.save();
    ctx.shadowColor = 'rgba(214,226,255,0.6)'; ctx.shadowBlur = 40;
    ell(ctx, 580, 190, 44, 44, '#e6ecff', 0);
    ctx.restore();
  }
  // monte al fondo
  ctx.beginPath();
  ctx.moveTo(0, hor);
  ctx.quadraticCurveTo(W * 0.3, hor - 92, W * 0.56, hor - 18);
  ctx.quadraticCurveTo(W * 0.8, hor - 76, W, hor - 12);
  ctx.lineTo(W, hor + 10); ctx.lineTo(0, hor + 10); ctx.closePath();
  fs(ctx, '#251a44', 0);
  // suelo
  ctx.fillStyle = '#3b2a26'; ctx.fillRect(0, hor, W, H - hor);
  // camino que se estrecha al fondo
  ctx.beginPath();
  ctx.moveTo(W / 2 - 34, hor);
  ctx.lineTo(W / 2 + 34, hor);
  ctx.lineTo(W / 2 + 300, H);
  ctx.lineTo(W / 2 - 300, H);
  ctx.closePath();
  fs(ctx, '#553d31', 0);
  // hierba en los bordes
  ctx.strokeStyle = 'rgba(70,86,56,0.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const p = (i % 13) / 13;
    const xx = i < 13 ? W / 2 - 40 - p * 300 : W / 2 + 40 + p * 300;
    const yy = hor + p * (H - hor) * 0.95 + 14;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 5, yy - 16 - p * 10); ctx.stroke();
  }
}

module.exports = {
  farol, sereno, campoEstacas, libroRegistro, nichoNumerado, caminoNoche,
};
