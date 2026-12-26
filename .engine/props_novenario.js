'use strict';
// Escenarios de la casa y del novenario (Andrea, la de Moca — parte 2).
// Interior de casa de campo, puerta trasera, gente rezando, comida y velones.
const A = require('./art.js');
const { C, rr, fs, ell, OUT } = A;

// ----------------------------------------------------- interior de la casa
// Pared de tablas de madera con zócalo y línea de suelo.
function interiorCasa(ctx, W, H, y, opt = {}) {
  const pared = opt.pared || '#4a3a63';
  const g = ctx.createLinearGradient(0, 0, 0, y);
  g.addColorStop(0, opt.top || '#2e2345');
  g.addColorStop(1, pared);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, y);
  // tablas verticales
  ctx.strokeStyle = 'rgba(28,16,48,0.35)'; ctx.lineWidth = 3;
  for (let x = 48; x < W; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y); ctx.stroke();
  }
  // zócalo
  ctx.beginPath(); rr(ctx, -4, y - 34, W + 8, 38, 0); fs(ctx, opt.zocalo || '#3a2c52', 4);
  // suelo
  ctx.fillStyle = opt.suelo || '#5d4733'; ctx.fillRect(0, y, W, H - y);
  ctx.strokeStyle = 'rgba(28,16,48,0.3)'; ctx.lineWidth = 3;
  for (let i = 1; i < 7; i++) {
    const yy = y + i * ((H - y) / 7);
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
  }
  ctx.strokeStyle = OUT; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
}

// Puerta de tablas. abierta: 0 cerrada, 1 abierta de par en par.
function puerta(ctx, x, yBase, s, opt = {}) {
  const w = 150 * s, h = 250 * s;
  // marco
  ctx.beginPath(); rr(ctx, x - w / 2 - 12 * s, yBase - h - 12 * s, w + 24 * s, h + 12 * s, 8 * s);
  fs(ctx, opt.marco || '#3b2b4f', 5 * s);
  const ab = opt.abierta || 0;
  if (ab > 0.02) {
    // hueco negro
    ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 4 * s);
    fs(ctx, '#080412', 4 * s);
  }
  // hoja (se abre girando sobre el canto izquierdo)
  ctx.save();
  ctx.translate(x - w / 2, yBase);
  ctx.transform(1 - ab * 0.92, 0, -ab * 0.3, 1, 0, 0);
  ctx.beginPath(); rr(ctx, 0, -h, w, h, 5 * s);
  fs(ctx, opt.col || '#8a5f3a', 5 * s);
  ctx.strokeStyle = 'rgba(28,16,48,0.4)'; ctx.lineWidth = 3 * s;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo((w / 4) * i, -h + 8 * s); ctx.lineTo((w / 4) * i, -8 * s); ctx.stroke();
  }
  // travesaños
  ctx.beginPath(); rr(ctx, 4 * s, -h * 0.74, w - 8 * s, 14 * s, 4 * s); fs(ctx, '#6f4a2c', 0);
  ctx.beginPath(); rr(ctx, 4 * s, -h * 0.32, w - 8 * s, 14 * s, 4 * s); fs(ctx, '#6f4a2c', 0);
  // pomo
  ell(ctx, w - 22 * s, -h * 0.5, 9 * s, 9 * s, '#e0c05a', 4 * s);
  ctx.restore();
}

// Ondas de golpe saliendo de un punto de la puerta.
function golpes(ctx, x, y, s, t, k) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = k;
  ctx.strokeStyle = '#ffd84d'; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const ph = (t * 1.5 + i * 0.33) % 1;
    ctx.globalAlpha = k * (1 - ph) * 0.9;
    ctx.lineWidth = 7 * s * (1 - ph * 0.5);
    const r = (26 + ph * 70) * s;
    ctx.beginPath(); ctx.arc(x, y, r, -0.85, 0.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI - 0.85, Math.PI + 0.85); ctx.stroke();
  }
  ctx.restore();
}

// Fila de gente rezando, vista de espaldas, con leve balanceo.
function rezadores(ctx, xs, yBase, s, t, opt = {}) {
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i];
    const ss = s * (0.88 + ((i * 53) % 24) / 100);
    const h = 168 * ss;
    const sway = Math.sin(t * 1.3 + i * 0.9) * 3 * ss;
    ell(ctx, x, yBase + 3 * ss, 32 * ss, 9 * ss, 'rgba(28,16,48,0.3)', 0);
    ctx.save();
    ctx.translate(sway, 0);
    // cuerpo
    ctx.beginPath();
    rr(ctx, x - 30 * ss, yBase - h + 54 * ss, 60 * ss, h - 54 * ss, 22 * ss);
    fs(ctx, i % 3 === 0 ? '#2a2140' : (i % 3 === 1 ? '#342a4c' : '#3c2f58'), 5 * ss);
    // cabeza agachada, de espaldas
    ell(ctx, x, yBase - h + 28 * ss, 25 * ss, 28 * ss, i % 4 === 0 ? C.skin[3] : C.skin[2], 5 * ss);
    // pelo o pañuelo
    ctx.beginPath(); rr(ctx, x - 25 * ss, yBase - h + 2 * ss, 50 * ss, 32 * ss, 15 * ss);
    fs(ctx, i % 2 ? '#1a1024' : '#2e2038', 0);
    ctx.restore();
  }
  void opt;
}

// Mesa con las ollas de la comida del novenario.
function mesaComida(ctx, x, yBase, s) {
  const w = 230 * s, h = 16 * s, altura = 92 * s;
  // patas
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); rr(ctx, x + sgn * (w / 2 - 20 * s) - 7 * s, yBase - altura, 14 * s, altura, 5 * s);
    fs(ctx, '#5e4228', 4 * s);
  }
  // tablero
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - altura - h, w, h + 6 * s, 6 * s);
  fs(ctx, '#8a6239', 5 * s);
  const ty = yBase - altura - h;
  // olla grande
  ctx.beginPath(); rr(ctx, x - 78 * s, ty - 54 * s, 96 * s, 54 * s, 10 * s);
  fs(ctx, '#9aa3b4', 5 * s);
  ctx.beginPath(); rr(ctx, x - 86 * s, ty - 64 * s, 112 * s, 14 * s, 7 * s);
  fs(ctx, '#7d8697', 5 * s);
  // olla pequeña
  ctx.beginPath(); rr(ctx, x + 32 * s, ty - 40 * s, 64 * s, 40 * s, 9 * s);
  fs(ctx, '#b9897a', 5 * s);
  // vapor
  ctx.strokeStyle = 'rgba(235,225,255,0.5)'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  for (const dx of [-54, -28]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, ty - 74 * s);
    ctx.quadraticCurveTo(x + (dx + 14) * s, ty - 96 * s, x + dx * s, ty - 116 * s);
    ctx.stroke();
  }
}

// Casa de campo de noche, con las ventanas encendidas y siluetas dentro.
function casaNoche(ctx, x, yBase, s, t, opt = {}) {
  const w = 300 * s, h = 190 * s;
  // cuerpo
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 8 * s);
  fs(ctx, opt.col || '#4a3b66', 5 * s);
  // techo de zinc a dos aguas
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 22 * s, yBase - h);
  ctx.lineTo(x, yBase - h - 74 * s);
  ctx.lineTo(x + w / 2 + 22 * s, yBase - h);
  ctx.closePath(); fs(ctx, opt.techo || '#6f3b43', 5 * s);
  // ventanas encendidas
  const vent = [[-78, 0], [78, 0]];
  for (const [dx] of vent) {
    const vx = x + dx * s, vy = yBase - h + 56 * s;
    ctx.beginPath(); rr(ctx, vx - 44 * s, vy, 88 * s, 76 * s, 7 * s);
    fs(ctx, '#ffce63', 5 * s);
    // siluetas dentro
    ctx.save();
    ctx.beginPath(); rr(ctx, vx - 44 * s, vy, 88 * s, 76 * s, 7 * s); ctx.clip();
    for (let i = 0; i < 3; i++) {
      const sx = vx - 30 * s + i * 30 * s + Math.sin(t * 1.1 + i + dx) * 3 * s;
      ell(ctx, sx, vy + 44 * s, 15 * s, 17 * s, 'rgba(40,20,60,0.85)', 0);
      ell(ctx, sx, vy + 24 * s, 9 * s, 10 * s, 'rgba(40,20,60,0.85)', 0);
    }
    ctx.restore();
  }
  // puerta cerrada
  ctx.beginPath(); rr(ctx, x - 30 * s, yBase - 92 * s, 60 * s, 92 * s, 5 * s);
  fs(ctx, '#7a5435', 5 * s);
  // resplandor cálido
  const g = ctx.createRadialGradient(x, yBase - h * 0.6, 20 * s, x, yBase - h * 0.6, 320 * s);
  g.addColorStop(0, 'rgba(255,198,110,0.22)');
  g.addColorStop(1, 'rgba(255,198,110,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 340 * s, yBase - h - 240 * s, 680 * s, 560 * s);
}

// Nueve velones en fila; los encendidos se marcan con k (0..9).
function nueveVelones(ctx, x, y, s, t, encendidos) {
  const paso = 68 * s;
  for (let i = 0; i < 9; i++) {
    const vx = x - paso * 4 + i * paso;
    const on = i < encendidos;
    ctx.beginPath(); rr(ctx, vx - 15 * s, y - 46 * s, 30 * s, 46 * s, 5 * s);
    fs(ctx, on ? '#e8e4dc' : '#6a6072', 4 * s);
    if (on) {
      const fl = 1 + Math.sin(t * 9 + i * 1.7) * 0.18;
      ell(ctx, vx, y - 58 * s, 8 * s * fl, 14 * s * fl, '#ffd84d', 3.5 * s);
      ell(ctx, vx, y - 56 * s, 4 * s * fl, 7 * s * fl, '#fff3c4', 0);
    } else {
      ctx.strokeStyle = '#3a3048'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(vx, y - 50 * s); ctx.lineTo(vx, y - 58 * s); ctx.stroke();
    }
  }
}

// Rosario colgando.
function rosario(ctx, x, y, s) {
  ctx.strokeStyle = '#c9b6e8'; ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(x - 44 * s, y);
  ctx.quadraticCurveTo(x, y + 70 * s, x + 44 * s, y);
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const p = i / 10;
    const bx = (1 - p) * (1 - p) * (x - 44 * s) + 2 * (1 - p) * p * x + p * p * (x + 44 * s);
    const by = (1 - p) * (1 - p) * y + 2 * (1 - p) * p * (y + 70 * s) + p * p * y;
    ell(ctx, bx, by, 5.5 * s, 5.5 * s, '#8a6fd0', 2.5 * s);
  }
  // cruz colgando
  ctx.beginPath(); rr(ctx, x - 4 * s, y + 70 * s, 8 * s, 34 * s, 3 * s); fs(ctx, '#b2794a', 3 * s);
  ctx.beginPath(); rr(ctx, x - 15 * s, y + 80 * s, 30 * s, 8 * s, 3 * s); fs(ctx, '#b2794a', 3 * s);
}

// Camino de tierra que se va hacia el fondo.
function camino(ctx, W, y, H, opt = {}) {
  ctx.beginPath();
  ctx.moveTo(W / 2 - 40, y);
  ctx.lineTo(W / 2 + 40, y);
  ctx.lineTo(W / 2 + (opt.ancho || 300), H);
  ctx.lineTo(W / 2 - (opt.ancho || 300), H);
  ctx.closePath();
  fs(ctx, opt.col || '#7a5a44', 0);
  ctx.strokeStyle = 'rgba(28,16,48,0.25)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(W / 2 - 40, y); ctx.lineTo(W / 2 - (opt.ancho || 300), H); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W / 2 + 40, y); ctx.lineTo(W / 2 + (opt.ancho || 300), H); ctx.stroke();
}

// Figura alta sin rasgos, la sombra que viene a buscar la cruz.
function figuraSombra(ctx, x, yBase, s, k) {
  ctx.save();
  ctx.globalAlpha = 0.3 + 0.55 * k;
  ell(ctx, x, yBase + 4 * s, 56 * s, 14 * s, '#0b0614', 0);
  ctx.beginPath(); rr(ctx, x - 44 * s, yBase - 300 * s, 88 * s, 300 * s, 44 * s);
  ctx.fillStyle = '#0d0718'; ctx.fill();
  ell(ctx, x, yBase - 312 * s, 34 * s, 38 * s, '#0d0718', 0);
  ctx.restore();
}

module.exports = {
  interiorCasa, puerta, golpes, rezadores, mesaComida, casaNoche,
  nueveVelones, rosario, camino, figuraSombra,
};
