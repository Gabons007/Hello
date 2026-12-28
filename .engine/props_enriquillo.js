'use strict';
// Props del dato del 28/12/2026 — Lago Enriquillo: corte del nivel del mar,
// agua hipersalina, cocodrilo americano, bosque seco y el cacique Enriquillo.
const A = require('./art.js');
const { C, rr, fs, ell } = A;

const T = {
  agua: '#2b8fa8',
  aguaProf: '#15607a',
  aguaClara: '#56c0d2',
  sal: '#eef4f7',
  salSombra: '#c9d8de',
  tierra: '#c2a06a',
  tierraSeca: '#a8854f',
  monte: '#4c7a52',
  monteOsc: '#2f5239',
  cactus: '#3f8a5c',
  croc: '#5d7a3c',
  crocOsc: '#3f5728',
  crocVientre: '#c6c88a',
  cielo: '#f6c98a',
};

function cieloSeco(ctx, W, H, k) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, k === 'noche' ? '#241a44' : '#3f2d6b');
  g.addColorStop(0.42, k === 'noche' ? '#3b2a63' : '#9a5f86');
  g.addColorStop(0.72, k === 'noche' ? '#55407e' : '#e09a6d');
  g.addColorStop(1, k === 'noche' ? '#6b5190' : '#f6c98a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// sol con ondas de calor
function solCalor(ctx, x, y, r, t) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.2);
  g.addColorStop(0, 'rgba(255,226,150,0.55)');
  g.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, Math.PI * 2); ctx.fill();
  ell(ctx, x, y, r, r, '#ffe08a', 5);
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,224,138,0.75)'; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const yy = y + r + 26 + i * 22;
    ctx.beginPath();
    for (let xx = x - r - 30; xx <= x + r + 30; xx += 10) {
      const v = yy + Math.sin((xx * 0.05) + t * 2.2 + i) * 5;
      xx === x - r - 30 ? ctx.moveTo(xx, v) : ctx.lineTo(xx, v);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// vapor subiendo del agua
function vapor(ctx, W, yBase, t, n) {
  ctx.save();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineCap = 'round';
  for (let i = 0; i < (n || 7); i++) {
    const x = (i + 0.5) * (W / (n || 7)) + Math.sin(t * 0.7 + i) * 14;
    const h = 90 + ((i * 37) % 60);
    const ph = (t * 0.55 + i * 0.3) % 1;
    ctx.globalAlpha = 0.5 * (1 - ph);
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const yy = yBase - ph * 50 - (h * k) / 8;
      const xx = x + Math.sin(k * 0.8 + t * 1.6 + i) * 11;
      k === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// agua del lago, plana y brillante
function aguaLago(ctx, x0, top, x1, bottom, t, opt = {}) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, opt.claro || T.aguaClara);
  g.addColorStop(0.45, T.agua);
  g.addColorStop(1, T.aguaProf);
  ctx.fillStyle = g; ctx.fillRect(x0, top, x1 - x0, bottom - top);
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, top, x1 - x0, bottom - top); ctx.clip();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const y = top + 26 + i * ((bottom - top) / 7);
    const w = 70 + ((i * 53) % 90);
    const x = x0 + 40 + ((i * 167) % Math.max(1, (x1 - x0 - 140))) + Math.sin(t * 1.3 + i) * 16;
    ctx.globalAlpha = 0.5 - i * 0.045;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  ctx.restore();
}

// costra de sal en la orilla
function costraSal(ctx, x0, y, x1, t) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, y + 30);
  let up = true;
  for (let x = x0; x <= x1; x += 44) {
    ctx.quadraticCurveTo(x + 22, y + (up ? 2 : 16), x + 44, y + 12 + Math.sin(x * 0.02) * 4);
    up = !up;
  }
  ctx.lineTo(x1, y + 44); ctx.lineTo(x0, y + 44); ctx.closePath();
  fs(ctx, T.sal, 5);
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = T.salSombra;
  for (let x = x0; x <= x1; x += 58) ell(ctx, x + 18, y + 34, 16, 7, T.salSombra, 0);
  ctx.restore();
  ctx.restore();
}

function cristalSal(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.8 + x) * 0.08); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -22); ctx.lineTo(20, -8); ctx.lineTo(14, 18); ctx.lineTo(-14, 18); ctx.lineTo(-20, -8);
  ctx.closePath(); fs(ctx, T.sal, 5);
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, 18);
  ctx.lineWidth = 3.5; ctx.strokeStyle = T.salSombra; ctx.stroke();
  ctx.restore();
}

// bosque seco: cactus columnar y arbusto espinoso
function cactus(ctx, x, yBase, s) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ctx.beginPath(); rr(ctx, -16, -150, 32, 150, 16); fs(ctx, T.cactus, 5.5);
  ctx.beginPath(); rr(ctx, -52, -104, 28, 72, 14); fs(ctx, T.cactus, 5.5);
  ctx.beginPath(); rr(ctx, 26, -126, 26, 86, 13); fs(ctx, T.cactus, 5.5);
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(28,16,48,0.35)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(-6, -140 + i * 26); ctx.lineTo(-6, -124 + i * 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -140 + i * 26); ctx.lineTo(6, -124 + i * 26); ctx.stroke();
  }
  ctx.restore();
}

function arbustoSeco(ctx, x, yBase, s) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  ctx.lineWidth = 6; ctx.strokeStyle = '#7b6440'; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(i * 15, -40 - Math.abs(i) * -6); ctx.stroke();
  }
  ell(ctx, 0, -48, 44, 24, 'rgba(96,120,78,0.9)', 5);
  ctx.restore();
}

// cocodrilo americano de perfil
function cocodrilo(ctx, x, y, s, t, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(opt.flip ? -s : s, s);
  const cola = Math.sin(t * 2.2) * 0.14;
  // cola
  ctx.save(); ctx.translate(-86, 0); ctx.rotate(cola);
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(-70, -26, -112, -2);
  ctx.quadraticCurveTo(-70, 12, 0, 16); ctx.closePath(); fs(ctx, T.croc, 5.5);
  ctx.restore();
  // cuerpo
  ctx.beginPath(); rr(ctx, -92, -26, 150, 52, 22); fs(ctx, T.croc, 5.5);
  ctx.beginPath(); rr(ctx, -84, 2, 132, 20, 10); fs(ctx, T.crocVientre, 0);
  // patas
  for (const px of [-56, 26]) {
    ctx.beginPath(); rr(ctx, px, 16, 22, 30, 9); fs(ctx, T.crocOsc, 5);
    ctx.beginPath(); rr(ctx, px - 6, 40, 36, 12, 6); fs(ctx, T.crocOsc, 5);
  }
  // crestas del lomo
  ctx.beginPath();
  for (let i = 0; i < 7; i++) { ctx.moveTo(-80 + i * 20, -26); ctx.lineTo(-70 + i * 20, -44); ctx.lineTo(-60 + i * 20, -26); }
  fs(ctx, T.crocOsc, 4.5);
  // hocico largo
  const boca = opt.boca ? 0.26 : 0.02;
  ctx.save(); ctx.translate(56, -6);
  ctx.beginPath(); rr(ctx, 0, -14, 104, 26, 10); fs(ctx, T.croc, 5.5);
  ctx.save(); ctx.rotate(boca); ctx.translate(0, 12);
  ctx.beginPath(); rr(ctx, 0, 0, 100, 18, 8); fs(ctx, T.croc, 5.5);
  ctx.restore();
  // dientes
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { ctx.moveTo(14 + i * 11, 12); ctx.lineTo(19 + i * 11, 24); ctx.lineTo(24 + i * 11, 12); }
  fs(ctx, '#ffffff', 0);
  ctx.restore();
  // ojo con pupila vertical
  ell(ctx, 30, -30, 15, 14, '#f4e9c7', 5);
  ctx.beginPath(); ctx.ellipse(31, -30, 4, 11, 0, 0, Math.PI * 2); fs(ctx, A.OUT, 0);
  // narina
  ell(ctx, 146, -16, 7, 6, T.crocOsc, 4);
  ctx.restore();
}

// solo ojos y narinas asomando del agua
function ojosAgua(ctx, x, y, s, t, opt = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.5 + x) * 3); ctx.scale(s, s);
  for (const sgn of [-1, 1]) {
    ell(ctx, sgn * 22, 0, 15, 13, '#f4e9c7', 5);
    ctx.beginPath(); ctx.ellipse(sgn * 22, 0, 4, 10, 0, 0, Math.PI * 2); fs(ctx, A.OUT, 0);
  }
  ell(ctx, -10, 34, 8, 6, T.crocOsc, 4);
  ell(ctx, 10, 34, 8, 6, T.crocOsc, 4);
  if (opt.estela) {
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.moveTo(-70, 18); ctx.lineTo(-150, 6); ctx.stroke();
  }
  ctx.restore();
}

// corte vertical: mar arriba, lago hundido abajo
function corteNivel(ctx, W, H, t, opt = {}) {
  const yMar = opt.yMar || 470, yLago = opt.yLago || 760;
  // roca
  ctx.beginPath();
  ctx.moveTo(0, yMar - 40); ctx.lineTo(W, yMar - 40); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  fs(ctx, T.tierraSeca, 0);
  // mar (izquierda)
  aguaLago(ctx, 0, yMar, 236, H, t, {});
  ctx.beginPath(); ctx.moveTo(236, yMar); ctx.lineTo(236, H);
  ctx.lineWidth = 6; ctx.strokeStyle = A.OUT; ctx.stroke();
  // cuenca del lago (derecha, hundida)
  ctx.beginPath();
  ctx.moveTo(236, yMar - 40);
  ctx.lineTo(300, yMar - 40); ctx.quadraticCurveTo(348, yLago - 30, 420, yLago - 10);
  ctx.lineTo(W, yLago - 10); ctx.lineTo(W, H); ctx.lineTo(236, H); ctx.closePath();
  fs(ctx, T.tierra, 6);
  aguaLago(ctx, 420, yLago, W, H - 120, t, {});
  costraSal(ctx, 352, yLago - 14, 428, t);
  // linea del nivel del mar
  ctx.save();
  ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd84d';
  ctx.beginPath(); ctx.moveTo(0, yMar); ctx.lineTo(W, yMar); ctx.stroke();
  ctx.restore();
  // flecha de profundidad
  const k = opt.k == null ? 1 : opt.k;
  if (k > 0.02) {
    const yEnd = yMar + (yLago - yMar) * k;
    ctx.save();
    ctx.lineWidth = 6; ctx.strokeStyle = '#ffd84d'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(596, yMar + 6); ctx.lineTo(596, yEnd); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(586, yEnd - 14); ctx.lineTo(596, yEnd); ctx.lineTo(606, yEnd - 14); ctx.stroke();
    ctx.restore();
  }
}

// cacique taino: banda y plumas, lanza
function cacique(ctx, x, yBase, s, t, opt = {}) {
  A.person(ctx, {
    x, y: yBase, s, t,
    shirt: '#a8603c', pants: '#8a4e30', skin: C.skin[2],
    pose: opt.pose || 'stand', mood: opt.mood || 'calm', hairStyle: 'long', hair: '#1c1326',
  });
  const hy = yBase - (86 + 92 + 28) * s;
  ctx.save(); ctx.translate(x, hy); ctx.scale(s, s);
  // banda frontal
  ctx.beginPath(); rr(ctx, -34, -30, 68, 17, 8); fs(ctx, '#d9b25a', 4.5);
  // plumas
  for (const [dx, rot, col] of [[-16, -0.42, '#d4493f'], [0, -0.04, '#f0e2c0'], [16, 0.36, '#d4493f']]) {
    ctx.save(); ctx.translate(dx, -30); ctx.rotate(rot + Math.sin(t * 1.4 + dx) * 0.05);
    ctx.beginPath(); ctx.ellipse(0, -26, 8, 26, 0, 0, Math.PI * 2); fs(ctx, col, 4);
    ctx.restore();
  }
  ctx.restore();
  // lanza
  if (opt.lanza !== false) {
    ctx.save();
    ctx.lineWidth = 9 * s; ctx.strokeStyle = '#8a6a44'; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 62 * s, yBase + 6 * s); ctx.lineTo(x + 50 * s, yBase - 268 * s); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 50 * s, yBase - 268 * s); ctx.lineTo(x + 38 * s, yBase - 300 * s);
    ctx.lineTo(x + 62 * s, yBase - 296 * s); ctx.closePath(); fs(ctx, '#cdd3dc', 4.5 * s);
    ctx.restore();
  }
}

// silueta de soldado espanol con morrion
function soldadoEsp(ctx, x, yBase, s, opt = {}) {
  ctx.save(); ctx.translate(x, yBase); ctx.scale(s, s);
  const col = opt.col || 'rgba(40,28,66,0.92)';
  ctx.beginPath(); rr(ctx, -26, -150, 52, 100, 16); fs(ctx, col, 0);
  ctx.beginPath(); rr(ctx, -18, -52, 16, 52, 8); fs(ctx, col, 0);
  ctx.beginPath(); rr(ctx, 4, -52, 16, 52, 8); fs(ctx, col, 0);
  ell(ctx, 0, -168, 20, 20, col, 0);
  // morrion
  ctx.beginPath();
  ctx.moveTo(-30, -176); ctx.quadraticCurveTo(0, -214, 30, -176);
  ctx.quadraticCurveTo(0, -190, -30, -176); ctx.closePath(); fs(ctx, col, 0);
  // pica
  ctx.lineWidth = 7; ctx.strokeStyle = col; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(24, -238); ctx.stroke();
  ctx.restore();
}

// ficha de fuente, tipo tarjeta
function fichaFuente(ctx, x, y, w, lines, opt = {}) {
  const h = 54 + lines.length * 46;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 20);
  fs(ctx, opt.bg || 'rgba(246,240,226,0.97)', 0);
  ctx.restore();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 20);
  ctx.lineWidth = 6; ctx.strokeStyle = A.OUT; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => {
    ctx.font = `700 ${i === 0 ? 34 : 30}px Poppins`;
    ctx.fillStyle = i === 0 ? '#6d33d6' : '#2a1d4a';
    ctx.fillText(l, x, y - h / 2 + 46 + i * 46);
  });
}

module.exports = {
  T, cieloSeco, solCalor, vapor, aguaLago, costraSal, cristalSal, cactus, arbustoSeco,
  cocodrilo, ojosAgua, corteNivel, cacique, soldadoEsp, fichaFuente,
};
