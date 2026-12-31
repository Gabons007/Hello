'use strict';
// Decorados del dato curioso del 31/12/2026: la fosa común bajo el parque
// Eugenio María de Hostos (antigua plaza Colombina), Zona Colonial de Santo
// Domingo, con los muertos del ciclón San Zenón del 3 de septiembre de 1930.
// Mismo lenguaje plano que props.js. Tono sobrio: ni gore ni estética de susto.
const { C, rr, fs, ell, OUT } = require('./art.js');
const P = require('./props.js');

const T = {
  cesped: '#4f8a52',
  cespedOsc: '#3c6e41',
  tierra: '#5b4433',
  tierraOsc: '#3a2a20',
  tierraHonda: '#241a18',
  piedra: '#cdbb95',
  piedraOsc: '#a8976f',
  sabana: '#ece2cf',
  sabanaOsc: '#c9bda6',
  hierro: '#3f3560',
  hoja: '#2f7a4a',
  hojaOsc: '#215a37',
};

// ------------------------------------------------------------------ fondos
function cieloParque(ctx, W, H) {
  ctx.fillStyle = P.grad(ctx, 0, 0, 0, H, [[0, '#3f7cb8'], [0.46, '#8fc0e2'], [1, '#e8dcc0']]);
  ctx.fillRect(0, 0, W, H);
}
function cieloCiclon(ctx, W, H) {
  ctx.fillStyle = P.grad(ctx, 0, 0, 0, H, [[0, '#191231'], [0.5, '#2b2149'], [1, '#413055']]);
  ctx.fillRect(0, 0, W, H);
}
function cieloSepia(ctx, W, H) {
  ctx.fillStyle = P.grad(ctx, 0, 0, 0, H, [[0, '#4a3a52'], [0.5, '#6b5450'], [1, '#9c8162']]);
  ctx.fillRect(0, 0, W, H);
}

// césped del parque con la línea de suelo marcada
function cesped(ctx, W, H, y, opt = {}) {
  ctx.beginPath(); ctx.rect(0, y, W, H - y);
  ctx.fillStyle = P.grad(ctx, 0, y, 0, H, [[0, opt.col || T.cesped], [1, opt.col2 || T.cespedOsc]]);
  ctx.fill();
  ctx.lineWidth = 4.5; ctx.strokeStyle = OUT;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  // matas sueltas
  ctx.strokeStyle = 'rgba(28,16,48,0.22)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const x = (i * 97) % W, yy = y + 24 + ((i * 53) % Math.max(40, H - y - 40));
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 7, yy - 13); ctx.lineTo(x + 14, yy); ctx.stroke();
  }
}

// losetas en perspectiva para el paseo del parque
function losetas(ctx, W, H, y) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, y, W, H - y); ctx.clip();
  for (let r = 0; r < 10; r++) {
    const yy = y + Math.pow(r / 9, 1.8) * (H - y) * 1.2;
    const hh = 10 + r * 6;
    for (let c = -2; c < 10; c++) {
      ctx.beginPath(); rr(ctx, c * (86 + r * 7) + (r % 2) * 42 - 60, yy, 78 + r * 7, hh, 6);
      fs(ctx, r % 2 ? T.piedra : T.piedraOsc, 2.5);
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------------ parque
function bancoParque(ctx, x, yBase, s, opt = {}) {
  const w = 210 * s;
  const col = opt.col || '#2f6f8a';
  const pata = opt.pata || T.hierro;
  // patas
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); rr(ctx, x + sgn * (w / 2 - 20 * s) - 9 * s, yBase - 56 * s, 18 * s, 56 * s, 5 * s);
    fs(ctx, pata, 4.5 * s);
  }
  // asiento
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - 70 * s, w, 20 * s, 7 * s); fs(ctx, col, 5 * s);
  // respaldo
  ctx.beginPath(); rr(ctx, x - w / 2 + 6 * s, yBase - 132 * s, w - 12 * s, 18 * s, 7 * s); fs(ctx, col, 5 * s);
  ctx.beginPath(); rr(ctx, x - w / 2 + 6 * s, yBase - 106 * s, w - 12 * s, 16 * s, 7 * s); fs(ctx, col, 5 * s);
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); rr(ctx, x + sgn * (w / 2 - 18 * s) - 7 * s, yBase - 136 * s, 14 * s, 74 * s, 6 * s);
    fs(ctx, pata, 4.5 * s);
  }
  ell(ctx, x, yBase + 5 * s, w * 0.52, 12 * s, 'rgba(28,16,48,0.2)', 0);
}

function arbolFrondoso(ctx, x, yBase, s, opt = {}) {
  const h = 230 * s;
  ctx.beginPath(); rr(ctx, x - 17 * s, yBase - h, 34 * s, h, 8 * s); fs(ctx, opt.tronco || '#6b4a30', 5 * s);
  const col = opt.col || T.hoja, col2 = opt.col2 || T.hojaOsc;
  const blobs = [[0, -h - 34, 92], [-74, -h + 18, 66], [76, -h + 14, 70], [-34, -h + 62, 58], [40, -h + 66, 54]];
  for (const [dx, dy, r] of blobs) ell(ctx, x + dx * s, yBase + dy * s, r * s, (r * 0.86) * s, col2, 5 * s);
  for (const [dx, dy, r] of blobs) ell(ctx, x + dx * s - 8 * s, yBase + dy * s - 10 * s, r * 0.78 * s, r * 0.66 * s, col, 0);
}

function placaParque(ctx, x, y, s, lineas, opt = {}) {
  const w = (opt.w || 430) * s, h = (36 + lineas.length * 40) * s;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 12 * s); fs(ctx, opt.bg || '#cdbb95', 5 * s);
  ctx.restore();
  ctx.beginPath(); rr(ctx, x - w / 2 + 9 * s, y - h / 2 + 9 * s, w - 18 * s, h - 18 * s, 7 * s);
  ctx.lineWidth = 3 * s; ctx.strokeStyle = 'rgba(28,16,48,0.42)'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lineas.forEach((l, i) => {
    ctx.font = `700 ${(opt.size || 30) * s}px Poppins`;
    ctx.fillStyle = opt.fg || '#2a2014';
    ctx.fillText(l, x, y - h / 2 + 32 * s + i * 40 * s);
  });
}

// ------------------------------------------------------- corte del terreno
// dibuja el subsuelo abierto: capas de tierra bajo la línea del parque
function corteTierra(ctx, W, H, y, opt = {}) {
  ctx.beginPath(); ctx.rect(0, y, W, H - y);
  ctx.fillStyle = P.grad(ctx, 0, y, 0, H, [[0, T.tierra], [0.5, T.tierraOsc], [1, T.tierraHonda]]);
  ctx.fill();
  // estratos
  ctx.strokeStyle = 'rgba(28,16,48,0.3)'; ctx.lineWidth = 4;
  for (let i = 1; i <= (opt.capas || 3); i++) {
    const yy = y + i * ((H - y) / ((opt.capas || 3) + 1));
    ctx.beginPath();
    ctx.moveTo(0, yy);
    for (let x = 0; x <= W; x += 60) ctx.lineTo(x, yy + Math.sin((x + i * 90) * 0.012) * 9);
    ctx.stroke();
  }
  // piedrecitas
  for (let i = 0; i < 30; i++) {
    ell(ctx, (i * 131) % W, y + 30 + ((i * 97) % Math.max(50, H - y - 60)), 6, 5, 'rgba(28,16,48,0.28)', 0);
  }
}

// franja de césped vista de canto, sobre el corte
function cantoCesped(ctx, W, y, h, opt = {}) {
  ctx.beginPath(); rr(ctx, -10, y, W + 20, h, 4);
  fs(ctx, opt.col || T.cesped, 4.5);
  ctx.beginPath(); ctx.rect(-10, y + h * 0.55, W + 20, h * 0.45);
  fs(ctx, T.tierra, 0);
}

// bulto envuelto en sábana: una forma sencilla, sin detalle anatómico
function bultoEnvuelto(ctx, x, y, s, opt = {}) {
  const w = 128 * s, h = 34 * s;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(opt.rot || 0);
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.quadraticCurveTo(-w / 2 + 6 * s, -h, -w * 0.22, -h * 0.92);
  ctx.quadraticCurveTo(w * 0.1, -h * 1.05, w / 2 - 8 * s, -h * 0.6);
  ctx.quadraticCurveTo(w / 2 + 4 * s, 0, w / 2 - 10 * s, 0);
  ctx.closePath();
  fs(ctx, opt.col || T.sabana, 4.5 * s);
  // pliegues
  ctx.strokeStyle = 'rgba(28,16,48,0.3)'; ctx.lineWidth = 3 * s;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(i * 30 * s, -h * 0.72); ctx.lineTo(i * 30 * s + 6 * s, -2 * s); ctx.stroke();
  }
  ctx.restore();
}

function filaBultos(ctx, x, y, n, s, opt = {}) {
  for (let i = 0; i < n; i++) {
    bultoEnvuelto(ctx, x + i * 140 * s, y, s, { rot: ((i * 7) % 5 - 2) * 0.012, col: i % 2 ? T.sabana : T.sabanaOsc });
  }
}

// ----------------------------------------------------------------- ciclón
function palmaDoblada(ctx, x, yBase, s, t, opt = {}) {
  const dob = (opt.dob == null ? 0.5 : opt.dob) + Math.sin(t * 3.4) * 0.07;
  ctx.save(); ctx.translate(x, yBase); ctx.rotate(dob);
  ctx.strokeStyle = opt.tronco || '#6b5438'; ctx.lineWidth = 17 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14 * s, -110 * s, 48 * s, -196 * s); ctx.stroke();
  ctx.translate(48 * s, -196 * s);
  for (let i = 0; i < 6; i++) {
    const a = -0.5 + i * 0.36 + Math.sin(t * 4 + i) * 0.07;
    ctx.save(); ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(66 * s, -14 * s, 124 * s, 24 * s);
    ctx.quadraticCurveTo(62 * s, 12 * s, 0, 10 * s);
    ctx.closePath(); fs(ctx, opt.hoja || '#2a5f45', 4 * s);
    ctx.restore();
  }
  ctx.restore();
}

function casaRota(ctx, x, yBase, s, t, opt = {}) {
  const w = 190 * s, h = 150 * s;
  const tilt = (opt.tilt == null ? 0.1 : opt.tilt);
  ctx.save(); ctx.translate(x, yBase); ctx.rotate(tilt);
  ctx.beginPath(); rr(ctx, -w / 2, -h, w, h, 6); fs(ctx, opt.col || '#8a5a32', 5 * s);
  // tablas
  ctx.strokeStyle = 'rgba(28,16,48,0.35)'; ctx.lineWidth = 3 * s;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-w / 2, -h + i * h / 5); ctx.lineTo(w / 2, -h + i * h / 5); ctx.stroke(); }
  // techo volando
  ctx.save();
  ctx.translate(26 * s + Math.sin(t * 2.2) * 16 * s, -h - 48 * s - Math.abs(Math.sin(t * 1.7)) * 22 * s);
  ctx.rotate(0.38 + Math.sin(t * 2) * 0.1);
  ctx.beginPath(); rr(ctx, -w * 0.56, -14 * s, w * 1.12, 26 * s, 6); fs(ctx, '#5f4a6e', 5 * s);
  ctx.restore();
  ctx.restore();
}

function viento(ctx, W, H, t, n, opt = {}) {
  ctx.strokeStyle = opt.col || 'rgba(226,236,245,0.33)';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < (n || 14); i++) {
    const y = ((i * 173) % (H * 0.72)) + 40;
    const x = ((i * 229 + t * 760) % (W + 420)) - 320;
    const len = 130 + (i % 4) * 70;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y - 16, x + len, y);
    ctx.stroke();
  }
}

function espiralCiclon(ctx, x, y, s, t, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.9);
  for (let b = 0; b < 4; b++) {
    ctx.save(); ctx.rotate((b * Math.PI) / 2);
    ctx.beginPath();
    for (let i = 0; i <= 26; i++) {
      const a = i * 0.2, r = (12 + i * 4.6) * s;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = opt.col || 'rgba(214,230,240,0.72)';
    ctx.lineWidth = 15 * s; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ell(ctx, x, y, 15 * s, 15 * s, 'rgba(18,10,36,0.8)', 0);
}

// ------------------------------------------------------------- población
// rejilla de iconos de persona: cols x filas; los primeros k van en rojo
function rejillaPersonas(ctx, x, y, cols, filas, paso, k, opt = {}) {
  const total = cols * filas;
  const marcados = Math.round(total * (k || 0));
  for (let i = 0; i < total; i++) {
    const cx = x + (i % cols) * paso, cy = y + Math.floor(i / cols) * paso * 1.24;
    const muerto = i < marcados;
    const col = muerto ? (opt.colM || '#d4493f') : (opt.col || 'rgba(236,226,207,0.9)');
    ell(ctx, cx, cy, paso * 0.2, paso * 0.2, col, 2.6);
    ctx.beginPath();
    rr(ctx, cx - paso * 0.2, cy + paso * 0.22, paso * 0.4, paso * 0.44, paso * 0.14);
    fs(ctx, col, 2.6);
  }
}

// ---------------------------------------------------------- otros objetos
function carreta(ctx, x, yBase, s, t, opt = {}) {
  const w = 190 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - 92 * s, w, 56 * s, 6 * s); fs(ctx, opt.col || '#7d5636', 5 * s);
  for (const sgn of [-1, 1]) {
    const cx = x + sgn * (w / 2 - 34 * s);
    ell(ctx, cx, yBase - 24 * s, 30 * s, 30 * s, '#4a3a28', 5 * s);
    ctx.save(); ctx.translate(cx, yBase - 24 * s); ctx.rotate((opt.rueda || 0) * 2.4);
    ctx.strokeStyle = 'rgba(28,16,48,0.6)'; ctx.lineWidth = 4 * s;
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate((i * Math.PI) / 4); ctx.beginPath(); ctx.moveTo(-26 * s, 0); ctx.lineTo(26 * s, 0); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  // vara
  ctx.strokeStyle = '#6b4a30'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - w / 2, yBase - 70 * s); ctx.lineTo(x - w / 2 - 70 * s, yBase - 48 * s); ctx.stroke();
}

function catre(ctx, x, yBase, s, opt = {}) {
  const w = 230 * s;
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); rr(ctx, x + sgn * (w / 2 - 14 * s) - 8 * s, yBase - 64 * s, 16 * s, 64 * s, 5 * s); fs(ctx, '#4a3a28', 4.5 * s);
  }
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - 82 * s, w, 24 * s, 7 * s); fs(ctx, '#cfc3ab', 5 * s);
  ctx.beginPath(); rr(ctx, x - w / 2 + 10 * s, yBase - 104 * s, w * 0.42, 26 * s, 9 * s); fs(ctx, '#ece2cf', 4.5 * s);
  if (opt.sabana !== false) {
    ctx.beginPath(); rr(ctx, x - w * 0.16, yBase - 96 * s, w * 0.62, 20 * s, 8 * s); fs(ctx, T.sabana, 4.5 * s);
  }
}

function cruzSalud(ctx, x, y, s, opt = {}) {
  const b = 34 * s, g = 12 * s;
  ctx.beginPath(); rr(ctx, x - g, y - b, g * 2, b * 2, 5 * s); fs(ctx, opt.col || '#d4493f', 4.5 * s);
  ctx.beginPath(); rr(ctx, x - b, y - g, b * 2, g * 2, 5 * s); fs(ctx, opt.col || '#d4493f', 4.5 * s);
}

// silueta de persona de pie, plana, para multitudes en segundo plano
function silueta(ctx, x, yBase, s, opt = {}) {
  const col = opt.col || 'rgba(28,16,48,0.68)';
  ell(ctx, x, yBase - 112 * s, 20 * s, 21 * s, col, 0);
  ctx.beginPath();
  rr(ctx, x - 24 * s, yBase - 92 * s, 48 * s, 94 * s, 20 * s);
  fs(ctx, col, 0);
  if (opt.sombrero) { ell(ctx, x, yBase - 128 * s, 34 * s, 7 * s, col, 0); }
}

function multitud(ctx, xs, yBase, s, opt = {}) {
  xs.forEach((x, i) => silueta(ctx, x, yBase + (i % 2) * 6 * s, s * (0.92 + (i % 3) * 0.06), {
    col: opt.col, sombrero: i % 2 === 0,
  }));
}

module.exports = {
  T, cieloParque, cieloCiclon, cieloSepia, cesped, losetas, bancoParque, arbolFrondoso,
  placaParque, corteTierra, cantoCesped, bultoEnvuelto, filaBultos, palmaDoblada,
  casaRota, viento, espiralCiclon, rejillaPersonas, carreta, catre, cruzSalud,
  silueta, multitud,
};
