'use strict';
// El espíritu de Oviedo — PARTE 2. Props propios de esta parte:
// la verja vista de cerca, el coro que reza en el patio, la greca de Mercedes,
// la gaceta de la ley de 1957, el mapa de Pedernales, los heridos del ciclón,
// el corte de tierra con algo enterrado y Mercedes con fiebre.
const A = require('./art.js');
const P = require('./props.js');
const O = require('./props_oviedo.js');
const { C, rr, fs, ell, OUT } = A;

// ----------------------------------------------------- barrotes en primer plano
// La verja del liceo vista desde fuera: tubos verticales delante de la cámara.
function barrotesDelante(ctx, W, H, opt = {}) {
  const col = opt.col || '#241c3c';
  const paso = opt.paso || 108;
  const grosor = opt.grosor || 20;
  ctx.save();
  ctx.globalAlpha = opt.alpha == null ? 1 : opt.alpha;
  for (let x = -40; x < W + 80; x += paso) {
    ctx.beginPath(); rr(ctx, x, -20, grosor, H + 40, grosor / 2);
    fs(ctx, col, 4);
    ctx.beginPath(); rr(ctx, x + 3, -20, grosor * 0.3, H + 40, grosor / 4);
    fs(ctx, 'rgba(255,255,255,0.09)', 0);
  }
  // travesaños
  for (const y of (opt.travesanos || [360, 880])) {
    ctx.beginPath(); rr(ctx, -40, y, W + 120, grosor * 0.9, grosor / 2);
    fs(ctx, col, 4);
  }
  ctx.restore();
}

// ------------------------------------------------- el coro que reza en el patio
// Siluetas encorvadas en dos filas, con la cabeza baja, meciéndose.
function coroRezando(ctx, xs, yBase, s, t, k, opt = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = (0.3 + 0.55 * k) * (opt.alpha == null ? 1 : opt.alpha);
  xs.forEach((x, i) => {
    const sway = Math.sin(t * 1.1 + i * 0.9) * 3.5;
    const inc = 0.10 + Math.sin(t * 1.1 + i) * 0.03;      // la reverencia
    ctx.save();
    ctx.translate(x + sway, yBase);
    ctx.rotate(inc * (i % 2 ? 1 : -1) * 0.35);
    const col = opt.col || '#4b3a7e';
    ctx.beginPath(); rr(ctx, -32 * s, -176 * s, 64 * s, 176 * s, 30 * s);
    fs(ctx, col, 4.5 * s);
    ctx.beginPath(); ell(ctx, 0, -192 * s, 25 * s, 27 * s, col, 4.5 * s);
    // filo de luz en el hombro, para que la silueta se despegue del fondo
    ctx.save();
    ctx.strokeStyle = 'rgba(190,170,245,0.5)'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -192 * s, 26 * s, Math.PI * 1.08, Math.PI * 1.62); ctx.stroke();
    ctx.restore();
    ctx.restore();
  });
  ctx.restore();
}

// ------------------------------------------------------------- greca y taza
function grecaCafe(ctx, x, yBase, s, t) {
  // cuerpo de la greca: dos troncos de cono enfrentados
  ctx.beginPath();
  ctx.moveTo(x - 30 * s, yBase);
  ctx.lineTo(x + 30 * s, yBase);
  ctx.lineTo(x + 22 * s, yBase - 44 * s);
  ctx.lineTo(x - 22 * s, yBase - 44 * s);
  ctx.closePath(); fs(ctx, '#9aa0ae', 5 * s);
  ctx.beginPath();
  ctx.moveTo(x - 22 * s, yBase - 46 * s);
  ctx.lineTo(x + 22 * s, yBase - 46 * s);
  ctx.lineTo(x + 30 * s, yBase - 96 * s);
  ctx.lineTo(x - 30 * s, yBase - 96 * s);
  ctx.closePath(); fs(ctx, '#b3b8c4', 5 * s);
  ctx.beginPath(); rr(ctx, x - 34 * s, yBase - 108 * s, 68 * s, 16 * s, 6 * s);
  fs(ctx, '#7f8694', 4.5 * s);
  // asa
  ctx.save(); ctx.lineWidth = 6 * s; ctx.strokeStyle = '#3b3550'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + 42 * s, yBase - 66 * s, 20 * s, -1.2, 1.2); ctx.stroke();
  ctx.restore();
  // vapor
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.45 + i / 3) % 1;
    ctx.save(); ctx.globalAlpha = (1 - ph) * 0.5;
    ctx.beginPath();
    const yv = yBase - 112 * s - ph * 70 * s;
    ctx.moveTo(x - 8 * s, yv);
    ctx.quadraticCurveTo(x + 10 * s, yv - 18 * s, x - 6 * s, yv - 36 * s);
    ctx.lineWidth = 5 * s; ctx.strokeStyle = '#e8e2f2'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  }
}

function tazaCafe(ctx, x, yBase, s) {
  ctx.beginPath();
  ctx.moveTo(x - 22 * s, yBase - 34 * s);
  ctx.lineTo(x + 22 * s, yBase - 34 * s);
  ctx.lineTo(x + 16 * s, yBase);
  ctx.lineTo(x - 16 * s, yBase);
  ctx.closePath(); fs(ctx, '#efe8da', 4.5 * s);
  ctx.beginPath(); ell(ctx, x, yBase - 34 * s, 22 * s, 7 * s, '#6b4326', 4 * s);
}

// --------------------------------------------- gaceta oficial de 1957, con sello
function gacetaLey(ctx, x, y, s, opt = {}) {
  const w = 250 * s, h = 320 * s;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(opt.rot || -0.03); ctx.translate(-x, -y);
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 10 * s);
  fs(ctx, '#efe6cd', 5 * s);
  // cabecera
  ctx.beginPath(); rr(ctx, x - w / 2 + 14 * s, y - h / 2 + 14 * s, w - 28 * s, 54 * s, 6 * s);
  fs(ctx, '#2d58a8', 4 * s);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${22 * s}px Poppins`; ctx.fillStyle = '#ffffff';
  ctx.fillText(opt.titulo || 'LEY · 1957', x, y - h / 2 + 42 * s);
  // renglones
  ctx.strokeStyle = 'rgba(60,46,30,0.42)'; ctx.lineWidth = 4 * s;
  for (let i = 0; i < 6; i++) {
    const yy = y - h / 2 + 96 * s + i * 24 * s;
    const ww = (i % 3 === 2 ? 0.42 : 0.66) * w;
    ctx.beginPath(); ctx.moveTo(x - w * 0.32, yy); ctx.lineTo(x - w * 0.32 + ww, yy); ctx.stroke();
  }
  // línea destacada
  if (opt.resalte) {
    ctx.beginPath(); rr(ctx, x - w * 0.33, y + 18 * s, w * 0.68, 30 * s, 6 * s);
    fs(ctx, 'rgba(255,216,77,0.92)', 0);
    ctx.font = `700 ${19 * s}px Poppins`; ctx.fillStyle = '#1c1030';
    ctx.fillText(opt.resalte, x + w * 0.01, y + 33 * s);
  }
  // sello lacrado
  ell(ctx, x + w * 0.24, y + h * 0.30, 30 * s, 30 * s, '#c8372d', 5 * s);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.arc(x + w * 0.24, y + h * 0.30, 18 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// ------------------------------------- mapa de la provincia de Pedernales
// Silueta simple, pegada a la frontera, con sus dos municipios marcados.
function mapaPedernales(ctx, x, y, s, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-120, -150);
  ctx.lineTo(-104, 40);
  ctx.lineTo(-40, 130);
  ctx.lineTo(96, 150);
  ctx.lineTo(132, 86);
  ctx.lineTo(70, 6);
  ctx.lineTo(46, -94);
  ctx.lineTo(-36, -152);
  ctx.closePath();
  fs(ctx, opt.col || '#3f3566', 6);
  // la laguna
  ctx.beginPath(); ell(ctx, 52, 86, 34, 20, '#2b7f94', 5);
  ctx.restore();
  const pts = opt.puntos || [];
  pts.forEach((p) => {
    ell(ctx, x + p.dx * s, y + p.dy * s, 11 * s, 11 * s, p.col || '#ffd84d', 4.5 * s);
    if (p.t) {
      P.labelChip(ctx, p.t, x + p.dx * s + (p.lx || 0), y + p.dy * s + (p.ly || -46), {
        size: p.size || 22, bg: p.bg || 'rgba(28,16,48,0.92)',
      });
    }
  });
}

// --------------------------------------------- salto de años: 1957 -> 1966
function saltoAnos(ctx, x, y, a, b, k, opt = {}) {
  const sep = opt.sep || 190;
  P.bigNumber(ctx, a, x - sep, y, opt.size || 86, '#ffffff');
  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0, k));
  ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  const x0 = x - sep + 92, x1 = x + sep - 92;
  const xe = x0 + (x1 - x0) * Math.min(1, k * 1.4);
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(xe, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(xe, y); ctx.lineTo(xe - 22, y - 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(xe, y); ctx.lineTo(xe - 22, y + 16); ctx.stroke();
  ctx.restore();
  if (k > 0.55) {
    ctx.save(); ctx.globalAlpha = (k - 0.55) / 0.45;
    P.bigNumber(ctx, b, x + sep, y, opt.size || 86, '#ff8b6b');
    ctx.restore();
  }
}

// ------------------------------------------------- rejilla de figuras heridas
function filaHeridos(ctx, x0, yTop, cols, rows, paso, k, opt = {}) {
  const total = cols * rows;
  const n = Math.round(total * Math.min(1, Math.max(0, k)));
  for (let i = 0; i < n; i++) {
    const cx = x0 + (i % cols) * paso;
    const cy = yTop + Math.floor(i / cols) * (paso * 1.5);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ell(ctx, cx, cy, 7, 8, opt.col || '#e0d4f2', 0);
    ctx.beginPath(); rr(ctx, cx - 7, cy + 10, 14, 24, 6);
    fs(ctx, opt.col || '#e0d4f2', 0);
    ctx.restore();
  }
}

// ------------------------------ corte de tierra con algo enterrado debajo
function corteEnterrado(ctx, W, H, y, t, k) {
  // cemento del patio
  ctx.beginPath(); rr(ctx, 0, y, W, 44, 0); fs(ctx, '#4a4266', 0);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 3;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(i * W / 6, y); ctx.lineTo(i * W / 6, y + 44); ctx.stroke(); }
  ctx.restore();
  // tierra
  P.grad(ctx, 0, y + 44, 0, H, [[0, '#3a2a28'], [1, '#231a22']]);
  ctx.fillRect(0, y + 44, W, H - y - 44);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(0, y + 44 + i * 68); ctx.bezierCurveTo(W * 0.3, y + 30 + i * 68, W * 0.7, y + 60 + i * 68, W, y + 44 + i * 68);
    ctx.stroke();
  }
  ctx.restore();
  // la forma enterrada: resplandor y bulto sin definir
  if (k > 0.01) {
    const pulso = 0.6 + Math.sin(t * 2.0) * 0.22;
    ctx.save();
    ctx.globalAlpha = k;
    ctx.shadowColor = `rgba(255,216,77,${0.55 * pulso})`; ctx.shadowBlur = 48;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, y + 268);
    ctx.bezierCurveTo(W / 2 - 120, y + 206, W / 2 + 60, y + 196, W / 2 + 136, y + 242);
    ctx.bezierCurveTo(W / 2 + 150, y + 290, W / 2 + 30, y + 318, W / 2 - 140, y + 268);
    ctx.closePath();
    fs(ctx, 'rgba(58,42,30,0.97)', 5);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = k * 0.9;
    ctx.setLineDash([11, 9]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,216,77,0.85)';
    ctx.beginPath(); ctx.ellipse(W / 2, y + 256, 158, 78, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.globalAlpha = k;
    ctx.save(); ctx.globalAlpha = k * pulso;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(W / 2 - 90 + i * 45, y + 232);
      ctx.lineTo(W / 2 - 78 + i * 45, y + 252);
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,216,77,0.8)'; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.restore();
  }
}

// ------------------------------------------ Mercedes con fiebre, de madrugada
function mercedesEnCama(ctx, x, yBase, s, t) {
  // cama
  ctx.beginPath(); rr(ctx, x - 168 * s, yBase - 100 * s, 336 * s, 100 * s, 10 * s);
  fs(ctx, '#6b4a2c', 5.5 * s);
  ctx.beginPath(); rr(ctx, x - 168 * s, yBase - 136 * s, 336 * s, 44 * s, 12 * s);
  fs(ctx, '#cfc6e0', 5 * s);
  // cabecero
  ctx.beginPath(); rr(ctx, x - 190 * s, yBase - 196 * s, 34 * s, 100 * s, 10 * s);
  fs(ctx, '#583c22', 5 * s);
  // almohada y cabeza con pelo cano
  ctx.beginPath(); ell(ctx, x - 150 * s, yBase - 152 * s, 34 * s, 23 * s, '#efe8da', 4.5 * s);
  ctx.beginPath(); ell(ctx, x - 112 * s, yBase - 154 * s, 31 * s, 28 * s, C.skin[2], 5 * s);
  ctx.beginPath(); ell(ctx, x - 118 * s, yBase - 170 * s, 29 * s, 17 * s, '#d8d2cc', 4.5 * s);
  ctx.save(); ctx.lineWidth = 3.4 * s; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
  for (const d of [-11, 3]) {
    ctx.beginPath(); ctx.arc(x - 112 * s + d * s, yBase - 158 * s, 7 * s, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  ctx.restore();
  // paño frío en la frente
  ctx.beginPath(); rr(ctx, x - 134 * s, yBase - 180 * s, 46 * s, 14 * s, 6 * s);
  fs(ctx, '#9fd0e4', 4 * s);
  // ondas de fiebre
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.55 + i / 3) % 1;
    ctx.save(); ctx.globalAlpha = (1 - ph) * 0.55;
    const yv = yBase - 192 * s - ph * 54 * s;
    ctx.beginPath();
    ctx.moveTo(x - 128 * s + i * 20 * s, yv);
    ctx.quadraticCurveTo(x - 116 * s + i * 20 * s, yv - 18 * s, x - 128 * s + i * 20 * s, yv - 36 * s);
    ctx.lineWidth = 5 * s; ctx.strokeStyle = '#ff9a5a'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  }
  // vaso de agua en la silla
  ctx.beginPath(); rr(ctx, x + 126 * s, yBase - 128 * s, 26 * s, 36 * s, 5 * s);
  fs(ctx, 'rgba(190,215,235,0.85)', 4 * s);
}

// ---------------------------------------- calle del pueblo de noche, en fuga
function calleNoche(ctx, W, H, y, t, opt = {}) {
  O.cieloNoche(ctx, W, H, { estrellas: opt.estrellas == null ? 18 : opt.estrellas });
  P.mountain(ctx, 120, y - 30, 440, 110, '#201842');
  P.mountain(ctx, 620, y - 30, 400, 90, '#1b1540');
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  fs(ctx, '#2e2545', 0);
  // calzada que se va al fondo
  ctx.beginPath();
  ctx.moveTo(W * 0.36, y); ctx.lineTo(W * 0.64, y); ctx.lineTo(W + 180, H); ctx.lineTo(-180, H);
  ctx.closePath(); fs(ctx, '#3a3155', 0);
  ctx.save();
  ctx.setLineDash([26, 26]); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.moveTo(W / 2, y + 10); ctx.lineTo(W / 2, H); ctx.stroke();
  ctx.restore();
  // casas a los lados
  P.woodHouse(ctx, 86, y + 72, 0.62, { roof: '#8d8597', col: '#6b5340' });
  P.woodHouse(ctx, 636, y + 72, 0.62, { roof: '#8d8597', col: '#6b5340' });
  P.woodHouse(ctx, 168, y + 8, 0.42, { roof: '#7c7589', col: '#5b4737' });
  P.woodHouse(ctx, 556, y + 8, 0.42, { roof: '#7c7589', col: '#5b4737' });
}

function lineasVelocidad(ctx, x, y, s, t, opt = {}) {
  ctx.save();
  ctx.strokeStyle = opt.col || 'rgba(255,255,255,0.45)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const ph = (t * 2.6 + i / 5) % 1;
    const yy = y - 150 * s + i * 42 * s;
    const len = (50 + ph * 90) * s;
    ctx.globalAlpha = (1 - ph) * 0.8;
    ctx.lineWidth = (3 + (i % 2) * 2) * s;
    ctx.beginPath(); ctx.moveTo(x - len, yy); ctx.lineTo(x - len * 0.25, yy); ctx.stroke();
  }
  ctx.restore();
}

// --------------------------------------- casa con la ventana encendida
function casaVentanaEncendida(ctx, x, yBase, s, k) {
  P.woodHouse(ctx, x, yBase, s, { roof: '#9aa6ae', col: '#c08f62' });
  const w = 54 * s, h = 48 * s;
  const vx = x + 10 * s, vy = yBase - 132 * s;
  ctx.save();
  ctx.shadowColor = `rgba(255,214,140,${0.75 * k})`; ctx.shadowBlur = 36 * s;
  ctx.beginPath(); rr(ctx, vx - w / 2, vy - h / 2, w, h, 6 * s);
  fs(ctx, k > 0.02 ? '#ffd98f' : '#3a3150', 4.5 * s);
  ctx.restore();
  ctx.save(); ctx.lineWidth = 4 * s; ctx.strokeStyle = OUT;
  ctx.beginPath(); ctx.moveTo(vx, vy - h / 2); ctx.lineTo(vx, vy + h / 2); ctx.stroke();
  ctx.restore();
}

module.exports = {
  barrotesDelante, coroRezando, grecaCafe, tazaCafe, gacetaLey, mapaPedernales,
  saltoAnos, filaHeridos, corteEnterrado, mercedesEnCama, calleNoche,
  lineasVelocidad, casaVentanaEncendida,
};
