'use strict';
// Piezas propias del dato del 27/12/2026: las alcantarillas de Ovando (1502)
// bajo la Ciudad Colonial de Santo Domingo. Mismo lenguaje plano que props.js.
const A = require('./art.js');
const { C, rr, fs, ell, OUT } = A;
const P = require('./props.js');

const BRICK = '#5b3f58';
const BRICK2 = '#4a3149';
const BRICK3 = '#6b4c62';
const AGUA = '#2f6f7e';

// ------------------------------------------------------------- rejilla
// reja de hierro de la calle; open 0..1 levanta la tapa
function rejilla(ctx, x, y, w, h, opt = {}) {
  const open = opt.open || 0;
  // hueco negro
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 10);
  fs(ctx, '#0b0618', 6);
  if (open > 0.02) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, w * 0.8);
    g.addColorStop(0, `rgba(120,200,220,${0.18 * open})`);
    g.addColorStop(1, 'rgba(120,200,220,0)');
    ctx.fillStyle = g; ctx.fill();
  }
  // marco
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 10);
  ctx.lineWidth = 8; ctx.strokeStyle = '#6a5a86'; ctx.stroke();
  // barrotes, se apartan al abrir
  ctx.save();
  ctx.beginPath(); rr(ctx, x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 8); ctx.clip();
  const k = 1 - open;
  ctx.strokeStyle = '#7d6b9c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    const bx = x + i * (w / 7.4) - open * i * 8;
    ctx.globalAlpha = 0.25 + 0.75 * k;
    ctx.beginPath(); ctx.moveTo(bx, y - h / 2 + 8); ctx.lineTo(bx, y + h / 2 - 8); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// chorro de agua cayendo por la reja
function chorro(ctx, x, y, w, len, t, k) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = k;
  const g = ctx.createLinearGradient(x, y, x, y + len);
  g.addColorStop(0, 'rgba(150,215,230,0.75)');
  g.addColorStop(1, 'rgba(110,180,200,0.12)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w * 0.32, y + len); ctx.lineTo(x - w * 0.32, y + len);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(205,240,248,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const px = x - w / 2 + 8 + i * (w / 5);
    const off = ((t * 520 + i * 90) % len);
    ctx.beginPath(); ctx.moveTo(px, y + off); ctx.lineTo(px - 3, y + off + 34); ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------- interior del tunel
// boveda de ladrillo en fuga, con canal de agua al fondo
function tunel(ctx, W, H, t, opt = {}) {
  const cx = opt.cx == null ? W / 2 : opt.cx;
  const vy = opt.vy == null ? 470 : opt.vy;   // punto de fuga
  const base = opt.base == null ? 880 : opt.base;
  ctx.fillStyle = P.grad(ctx, 0, 0, 0, H, [[0, '#17102e'], [0.6, '#1f1536'], [1, '#160e28']]);
  ctx.fillRect(0, 0, W, H);
  // anillos de ladrillo, del fondo hacia delante
  const N = opt.rings || 7;
  for (let i = N; i >= 1; i--) {
    const k = i / N;                         // 1 = el mas cercano
    const hw = 60 + 300 * Math.pow(k, 1.7);
    const top = vy - 30 - 320 * Math.pow(k, 1.7);
    const bot = base - (1 - k) * (base - vy - 40) * 0.82;
    ctx.beginPath();
    ctx.moveTo(cx - hw, bot);
    ctx.lineTo(cx - hw, top + hw * 0.52);
    ctx.quadraticCurveTo(cx, top - hw * 0.25, cx + hw, top + hw * 0.52);
    ctx.lineTo(cx + hw, bot);
    ctx.closePath();
    const shade = i % 2 ? BRICK2 : BRICK;
    fs(ctx, shade, i === N ? 0 : 5);
    // ladrillos del anillo delantero
    if (i >= N - 2) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - hw, bot);
      ctx.lineTo(cx - hw, top + hw * 0.52);
      ctx.quadraticCurveTo(cx, top - hw * 0.25, cx + hw, top + hw * 0.52);
      ctx.lineTo(cx + hw, bot); ctx.closePath(); ctx.clip();
      ctx.strokeStyle = 'rgba(20,12,38,0.33)'; ctx.lineWidth = 3;
      for (let r = 0; r < 12; r++) {
        const yy = top + r * 34;
        ctx.beginPath(); ctx.moveTo(cx - hw, yy); ctx.lineTo(cx + hw, yy); ctx.stroke();
      }
      for (let cc = -4; cc <= 4; cc++) {
        ctx.beginPath(); ctx.moveTo(cx + cc * 66, top); ctx.lineTo(cx + cc * 90, bot); ctx.stroke();
      }
      ctx.restore();
    }
  }
  // fondo oscuro del tunel
  ell(ctx, cx, vy + 10, 62, 72, '#0a0518', 0);
  // canal de agua
  const wy = base - 36;
  ctx.beginPath();
  ctx.moveTo(cx - 36, vy + 46);
  ctx.lineTo(cx + 36, vy + 46);
  ctx.lineTo(cx + 230, H); ctx.lineTo(cx - 230, H);
  ctx.closePath();
  fs(ctx, AGUA, 0);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 36, vy + 46); ctx.lineTo(cx + 36, vy + 46);
  ctx.lineTo(cx + 230, H); ctx.lineTo(cx - 230, H); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = 'rgba(190,235,245,0.4)'; ctx.lineWidth = 4;
  for (let i = 0; i < 7; i++) {
    const p = ((t * 0.42 + i / 7) % 1);
    const yy = vy + 46 + Math.pow(p, 1.8) * (H - vy - 46);
    const sw = 36 + Math.pow(p, 1.8) * 194;
    ctx.beginPath();
    ctx.moveTo(cx - sw, yy);
    ctx.quadraticCurveTo(cx, yy + 10 + 8 * Math.sin(t * 3 + i), cx + sw, yy);
    ctx.stroke();
  }
  ctx.restore();
  // luz que entra desde arriba
  if (opt.luz !== false) {
    const g = ctx.createLinearGradient(cx + 150, 0, cx + 150, base);
    g.addColorStop(0, 'rgba(180,220,240,0.22)');
    g.addColorStop(1, 'rgba(180,220,240,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx + 96, 120); ctx.lineTo(cx + 206, 120);
    ctx.lineTo(cx + 268, base); ctx.lineTo(cx + 44, base);
    ctx.closePath(); ctx.fill();
  }
}

// ------------------------------------------------------------- pirata
// pirata de caricatura amable; alpha para dibujarlo como idea, no como hecho
function pirata(ctx, x, y, s, t, opt = {}) {
  ctx.save();
  ctx.globalAlpha = opt.alpha == null ? 1 : opt.alpha;
  const sway = Math.sin(t * 1.6) * 3 * s;
  ctx.translate(sway, 0);
  A.person(ctx, {
    x, y, s, t,
    shirt: opt.shirt || '#6d3a52', pants: '#39304f',
    skin: C.skin[1], pose: opt.pose || 'stand', mood: opt.mood || 'smug',
  });
  const hy = y - (86 + 92 + 58 - 30) * s;     // altura de la cabeza, como en art.person
  // sombrero de tres picos, por encima de la cabeza
  ctx.beginPath();
  ctx.moveTo(x - 64 * s, hy - 44 * s);
  ctx.quadraticCurveTo(x, hy - 104 * s, x + 64 * s, hy - 44 * s);
  ctx.quadraticCurveTo(x, hy - 62 * s, x - 64 * s, hy - 44 * s);
  fs(ctx, '#2b2340', 5 * s);
  // calavera
  ell(ctx, x, hy - 64 * s, 9 * s, 10 * s, '#f1ecdd', 3 * s);
  // parche sobre un ojo
  ctx.strokeStyle = OUT; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x - 30 * s, hy - 12 * s); ctx.lineTo(x + 26 * s, hy - 2 * s); ctx.stroke();
  ell(ctx, x - 13 * s, hy - 2 * s, 11 * s, 11 * s, '#1f1733', 0);
  ctx.restore();
}

// senal roja de prohibido, sobre lo que sea
function noSigno(ctx, x, y, r, k) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, k);
  ctx.lineWidth = 14; ctx.strokeStyle = '#d4493f'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  const a = Math.PI / 4;
  ctx.beginPath();
  ctx.moveTo(x - Math.cos(a) * r, y + Math.sin(a) * r);
  ctx.lineTo(x + Math.cos(a) * r, y - Math.sin(a) * r);
  ctx.stroke();
  ctx.restore();
}

// sello rojo girado, para marcar lo que no tiene fuente
function sello(ctx, x, y, s, text, k) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, k);
  ctx.translate(x, y); ctx.rotate(-0.22); ctx.scale(s, s);
  ctx.font = '700 40px Poppins';
  const w = ctx.measureText(text).width + 66;
  ctx.lineWidth = 9; ctx.strokeStyle = '#d4493f';
  ctx.beginPath(); rr(ctx, -w / 2, -46, w, 92, 14); ctx.stroke();
  ctx.fillStyle = '#d4493f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

// --------------------------------------------------------- la ciudad
// plano cenital de la Ciudad Colonial: manzanas, rio y los dos drenajes
function planoCiudad(ctx, x, y, w, h, t, opt = {}) {
  ctx.save();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 18);
  fs(ctx, '#efe4c6', 6);
  ctx.beginPath(); rr(ctx, x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12, 14); ctx.clip();
  // manzanas macizas, con las calles en blanco entre ellas
  const cw = w / 6, ch = h / 7;
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 7; j++) {
      const bx = x - w / 2 + cw * i + 9, by = y - h / 2 + ch * j + 9;
      ctx.beginPath(); rr(ctx, bx, by, cw - 18, ch - 18, 4);
      fs(ctx, (i + j) % 2 ? '#d8c69c' : '#cdb98c', 2.5);
    }
  }
  // el rio Ozama por el este
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 54, y - h / 2);
  ctx.quadraticCurveTo(x + w / 2 - 94, y, x + w / 2 - 40, y + h / 2);
  ctx.lineTo(x + w / 2, y + h / 2); ctx.lineTo(x + w / 2, y - h / 2);
  ctx.closePath(); fs(ctx, '#7fb3bf', 0);
  // los dos drenajes, en trazo grueso
  const draw = (pts, col, k) => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, k));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(28,16,48,0.85)'; ctx.lineWidth = 19;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
    ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
    ctx.stroke();
    ctx.restore();
  };
  const k1 = opt.k1 == null ? 1 : opt.k1, k2 = opt.k2 == null ? 1 : opt.k2;
  const nodo = (px, py, col, k) => {
    if (k <= 0.3) return;
    ctx.save(); ctx.globalAlpha = Math.min(1, k);
    ell(ctx, px, py, 13, 13, col, 5); ctx.restore();
  };
  const l1 = [[x - w * 0.4, y - h * 0.22], [x - w * 0.1, y - h * 0.26], [x + w * 0.18, y - h * 0.24], [x + w * 0.41, y - h * 0.18]];
  const l2 = [[x - w * 0.4, y + h * 0.26], [x - w * 0.1, y + h * 0.22], [x + w * 0.18, y + h * 0.24], [x + w * 0.41, y + h * 0.16]];
  draw(l1, '#c8372d', k1); draw(l2, '#2f6f7e', k2);
  nodo(l1[3][0], l1[3][1], '#c8372d', k1); nodo(l2[3][0], l2[3][1], '#2f6f7e', k2);
  ctx.restore();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 18);
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
}

// silueta de la catedral
function catedral(ctx, x, yBase, s, opt = {}) {
  const col = opt.col || '#43356d';
  const w = 230 * s, h = 250 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 6); fs(ctx, col, 5);
  // torre
  ctx.beginPath(); rr(ctx, x - w / 2 - 44 * s, yBase - h - 70 * s, 76 * s, h + 70 * s, 6); fs(ctx, col, 5);
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 50 * s, yBase - h - 70 * s);
  ctx.lineTo(x - w / 2 - 6 * s, yBase - h - 132 * s);
  ctx.lineTo(x - w / 2 + 38 * s, yBase - h - 70 * s);
  ctx.closePath(); fs(ctx, opt.techo || '#5a4489', 5);
  // rosetón y puerta
  ell(ctx, x, yBase - h * 0.62, 30 * s, 30 * s, opt.win || '#2b2049', 4);
  ctx.beginPath();
  ctx.moveTo(x - 36 * s, yBase);
  ctx.lineTo(x - 36 * s, yBase - 78 * s);
  ctx.quadraticCurveTo(x, yBase - 132 * s, x + 36 * s, yBase - 78 * s);
  ctx.lineTo(x + 36 * s, yBase); ctx.closePath();
  fs(ctx, opt.win || '#2b2049', 4);
}

// silueta del Alcázar: bloque con dos pisos de arcos
function alcazar(ctx, x, yBase, s, opt = {}) {
  const col = opt.col || '#43356d';
  const w = 280 * s, h = 190 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 6); fs(ctx, col, 5);
  for (let fila = 0; fila < 2; fila++) {
    for (let i = -2; i <= 2; i++) {
      const ax = x + i * 52 * s, ay = yBase - h + 44 * s + fila * 78 * s;
      ctx.beginPath();
      ctx.moveTo(ax - 18 * s, ay + 40 * s);
      ctx.lineTo(ax - 18 * s, ay + 6 * s);
      ctx.quadraticCurveTo(ax, ay - 22 * s, ax + 18 * s, ay + 6 * s);
      ctx.lineTo(ax + 18 * s, ay + 40 * s); ctx.closePath();
      fs(ctx, opt.win || '#2b2049', 3.5);
    }
  }
}

// linea de puntos entre dos puntos: el pasadizo que la leyenda imagina
function pasadizo(ctx, x1, y1, x2, y2, t, k, dip) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, k);
  ctx.setLineDash([18, 16]);
  ctx.lineDashOffset = -t * 40;
  ctx.lineWidth = 10; ctx.strokeStyle = '#e8c06a'; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + (dip == null ? 120 : dip), x2, y2);
  ctx.stroke();
  ctx.restore();
}

// calle moderna con el agua subiendo; nivel 0..1
function calleInundada(ctx, W, yBase, nivel, t, opt = {}) {
  const h = 150 * nivel;
  if (h < 2) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, yBase - h, W, h + 60);
  fs(ctx, 'rgba(60,130,150,0.82)', 0);
  ctx.strokeStyle = 'rgba(200,240,248,0.5)'; ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const yy = yBase - h + 14 + i * 32;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    for (let xx = 0; xx <= W; xx += 40) {
      ctx.lineTo(xx, yy + Math.sin(xx / 70 + t * 2.2 + i) * 6);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// bloque de edificio moderno, para contrastar con la zona antigua
function edificioModerno(ctx, x, yBase, s, opt = {}) {
  const w = 150 * s, h = (opt.h || 330) * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 6); fs(ctx, opt.col || '#39406e', 5);
  for (let r = 0; r < 6; r++) {
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      rr(ctx, x + c * 44 * s - 16 * s, yBase - h + 26 * s + r * 48 * s, 32 * s, 32 * s, 4);
      fs(ctx, (r + c) % 2 ? '#f0d69a' : '#2b2f55', 3);
    }
  }
}

// pico de obrero en movimiento
function pico(ctx, x, y, s, ang) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); rr(ctx, -6 * s, -4 * s, 12 * s, 120 * s, 6 * s); fs(ctx, '#8a5a32', 4 * s);
  ctx.beginPath();
  ctx.moveTo(-54 * s, 0);
  ctx.quadraticCurveTo(0, -26 * s, 54 * s, 0);
  ctx.quadraticCurveTo(0, -10 * s, -54 * s, 0);
  fs(ctx, '#9aa2b1', 4 * s);
  ctx.restore();
}

// rollo de plano en la mano del gobernador
function planoRollo(ctx, x, y, s, rot) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot || -0.5);
  ctx.beginPath(); rr(ctx, -16 * s, -74 * s, 32 * s, 148 * s, 14 * s); fs(ctx, '#efe4c6', 5 * s);
  ctx.strokeStyle = 'rgba(70,52,32,0.5)'; ctx.lineWidth = 3 * s;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(-10 * s, i * 26 * s); ctx.lineTo(10 * s, i * 26 * s); ctx.stroke();
  }
  ctx.restore();
}

module.exports = {
  BRICK, BRICK2, BRICK3, AGUA,
  rejilla, chorro, tunel, pirata, noSigno, sello, planoCiudad,
  catedral, alcazar, pasadizo, calleInundada, edificioModerno, pico, planoRollo,
};
