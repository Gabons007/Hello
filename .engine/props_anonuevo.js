'use strict';
// Decorados del especial de fin de año 2026-2027: husos horarios, la línea
// internacional de cambio de fecha, Kiribati, Santo Domingo, Baker y Howland.
// Mismo lenguaje plano que props.js.
const { C, rr, fs, ell, OUT } = require('./art.js');
const P = require('./props.js');

const T = {
  mar: '#1b5f7e',
  marOsc: '#123f58',
  tierra: '#4f8a52',
  tierraOsc: '#3a6b45',
  noche: '#140e2e',
  oro: '#ffd84d',
  rosa: '#f06a9b',
  cian: '#58d2e0',
  arena: '#e6d1a4',
  palma: '#2f8a58',
};

function cieloFiesta(ctx, W, H) {
  ctx.fillStyle = P.grad(ctx, 0, 0, 0, H, [[0, '#0d0a24'], [0.5, '#1b1340'], [1, '#2b1d50']]);
  ctx.fillRect(0, 0, W, H);
}
function cieloAmanecer(ctx, W, H) {
  ctx.fillStyle = P.grad(ctx, 0, 0, 0, H, [[0, '#2a2358'], [0.42, '#8a5a7e'], [0.72, '#e8915e'], [1, '#f7d79a']]);
  ctx.fillRect(0, 0, W, H);
}

function estrellas(ctx, W, hasta, t, n) {
  for (let i = 0; i < (n || 50); i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 12345.6789;
    const x = (h1 - Math.floor(h1)) * W, y = (h2 - Math.floor(h2)) * hasta;
    const k = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.6 + i));
    ell(ctx, x, y, 2.6, 2.6, `rgba(255,255,255,${k})`, 0);
  }
}

// globo terráqueo plano, con un lado iluminado y otro a oscuras
function globo(ctx, x, y, r, t, opt = {}) {
  ctx.save();
  ell(ctx, x, y, r, r, opt.mar || T.mar, 6);
  ctx.beginPath(); ctx.arc(x, y, r - 3, 0, Math.PI * 2); ctx.clip();
  // continentes, manchas sencillas que giran
  const rot = (opt.rot == null ? t * 0.25 : opt.rot);
  const blobs = [[-0.42, -0.3, 0.3, 0.26], [-0.2, 0.26, 0.22, 0.3], [0.18, -0.34, 0.34, 0.22],
                 [0.3, 0.16, 0.26, 0.2], [0.62, -0.05, 0.18, 0.16], [-0.72, 0.05, 0.16, 0.2]];
  for (const [bx, by, bw, bh] of blobs) {
    const px = x + Math.sin(rot + bx * 3.4) * r * 0.74 + bx * r * 0.22;
    ell(ctx, px, y + by * r, bw * r, bh * r, opt.tierra || T.tierra, 0);
  }
  // lado de noche
  const lado = opt.noche == null ? 1 : opt.noche;
  if (lado) {
    const g = ctx.createLinearGradient(x - r, 0, x + r, 0);
    if (lado > 0) { g.addColorStop(0, 'rgba(10,6,26,0)'); g.addColorStop(0.46, 'rgba(10,6,26,0.12)'); g.addColorStop(1, 'rgba(10,6,26,0.76)'); }
    else { g.addColorStop(0, 'rgba(10,6,26,0.76)'); g.addColorStop(0.54, 'rgba(10,6,26,0.12)'); g.addColorStop(1, 'rgba(10,6,26,0)'); }
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
}

// mapa del mundo esquemático, rectangular, para marcar husos y la línea
function mapaMundi(ctx, x, y, w, h, opt = {}) {
  ctx.save();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 16);
  fs(ctx, opt.mar || T.marOsc, 6);
  ctx.beginPath(); rr(ctx, x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 12); ctx.clip();
  const L = x - w / 2, Tp = y - h / 2;
  const cont = [
    [0.09, 0.22, 0.10, 0.17], [0.14, 0.52, 0.06, 0.20],
    [0.46, 0.20, 0.07, 0.13], [0.50, 0.46, 0.08, 0.20],
    [0.62, 0.26, 0.14, 0.16], [0.76, 0.66, 0.07, 0.09],
  ];
  for (const [cx, cy, cw, ch] of cont) {
    ell(ctx, L + cx * w, Tp + cy * h, cw * w, ch * h, opt.tierra || T.tierra, 0);
  }
  // meridianos
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2;
  for (let i = 1; i < 12; i++) {
    ctx.beginPath(); ctx.moveTo(L + (i / 12) * w, Tp); ctx.lineTo(L + (i / 12) * w, Tp + h); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 16);
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
}

// la línea internacional de cambio de fecha, en zigzag
function lineaFecha(ctx, x, y, w, h, k, opt = {}) {
  const L = x - w / 2, Tp = y - h / 2;
  const pts = [[0.90, 0.00], [0.90, 0.18], [0.955, 0.24], [0.955, 0.40],
               [0.875, 0.46], [0.875, 0.62], [0.93, 0.68], [0.93, 1.00]];
  const n = Math.max(2, Math.round(pts.length * Math.min(1, k == null ? 1 : k)));
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.setLineDash([16, 12]);
  ctx.strokeStyle = opt.col || T.oro; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(L + pts[0][0] * w, Tp + pts[0][1] * h);
  for (let i = 1; i < n; i++) ctx.lineTo(L + pts[i][0] * w, Tp + pts[i][1] * h);
  ctx.stroke();
  ctx.restore();
}

// marcador sobre el mapa
function marca(ctx, x, y, s, col, t) {
  const pulso = 1 + 0.18 * Math.sin((t || 0) * 5);
  ctx.save();
  ctx.shadowColor = col; ctx.shadowBlur = 20;
  ell(ctx, x, y, 11 * s * pulso, 11 * s * pulso, col, 4 * s);
  ctx.restore();
}

// reloj redondo grande
function relojGrande(ctx, x, y, r, hh, mm, opt = {}) {
  ell(ctx, x, y, r, r, opt.bg || '#f2ead6', 6);
  ctx.strokeStyle = OUT; ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82);
    ctx.lineTo(x + Math.sin(a) * r * 0.92, y - Math.cos(a) * r * 0.92);
    ctx.stroke();
  }
  const ah = ((hh % 12) + mm / 60) / 12 * Math.PI * 2;
  const am = (mm / 60) * Math.PI * 2;
  ctx.lineCap = 'round';
  ctx.lineWidth = 9; ctx.strokeStyle = OUT;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ah) * r * 0.48, y - Math.cos(ah) * r * 0.48); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(am) * r * 0.72, y - Math.cos(am) * r * 0.72); ctx.stroke();
  ell(ctx, x, y, 7, 7, OUT, 0);
}

// atolón: anillo de arena con laguna dentro
function atolon(ctx, x, y, w, h, opt = {}) {
  ell(ctx, x, y, w, h, opt.arena || T.arena, 6);
  ell(ctx, x, y, w * 0.58, h * 0.52, opt.laguna || '#35a7bd', 4);
}

function palmaCorta(ctx, x, yBase, s, t, opt = {}) {
  ctx.save(); ctx.translate(x, yBase); ctx.rotate(Math.sin(t * 1.3) * 0.045);
  ctx.strokeStyle = opt.tronco || '#8a6a44'; ctx.lineWidth = 11 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8 * s, -58 * s, -18 * s, -104 * s); ctx.stroke();
  ctx.translate(-18 * s, -104 * s);
  for (let i = 0; i < 5; i++) {
    const a = -1.0 + i * 0.5;
    ctx.save(); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(44 * s, -12 * s, 82 * s, 16 * s);
    ctx.quadraticCurveTo(42 * s, 8 * s, 0, 8 * s);
    ctx.closePath(); fs(ctx, opt.hoja || T.palma, 4 * s);
    ctx.restore();
  }
  ctx.restore();
}

function islote(ctx, x, yBase, s, opt = {}) {
  ell(ctx, x, yBase, 110 * s, 26 * s, opt.arena || T.arena, 5 * s);
  if (opt.palmas !== false) {
    palmaCorta(ctx, x - 26 * s, yBase - 8 * s, s * 0.9, opt.t || 0, {});
    palmaCorta(ctx, x + 34 * s, yBase - 4 * s, s * 0.7, (opt.t || 0) + 1.3, {});
  }
}

function marPlano(ctx, W, H, y, t, opt = {}) {
  ctx.beginPath(); ctx.rect(0, y, W, H - y);
  ctx.fillStyle = P.grad(ctx, 0, y, 0, H, [[0, opt.col || T.mar], [1, opt.col2 || T.marOsc]]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const yy = y + 26 + ((i * 61) % Math.max(40, H - y - 50));
    const xx = ((i * 137 + t * 26) % (W + 160)) - 80;
    ctx.beginPath();
    ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 22, yy - 8, xx + 46, yy);
    ctx.stroke();
  }
}

function fuegos(ctx, W, H, t, n, opt = {}) {
  const cols = [T.oro, T.rosa, T.cian, '#9be86a', '#ffffff'];
  for (let i = 0; i < (n || 5); i++) {
    const per = 1.6 + (i % 4) * 0.45;
    const fase = ((t + i * 0.7) % per) / per;
    if (fase > 0.82) continue;
    const cx = ((i * 211) % (W - 160)) + 80;
    const cy = 150 + ((i * 97) % 300);
    const r = fase * (opt.r || 118);
    const a = Math.max(0, 1 - fase * 1.22);
    const col = cols[i % cols.length];
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r * 0.55, cy + Math.sin(ang) * r * 0.55);
      ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function confeti(ctx, W, H, t, n) {
  const cols = [T.oro, T.rosa, T.cian, '#9be86a', '#ffffff'];
  for (let i = 0; i < (n || 40); i++) {
    const hx = Math.sin(i * 45.233) * 9731.17;
    const hy = Math.sin(i * 27.611) * 5417.93;
    const x = (hx - Math.floor(hx)) * W;
    const y = (((hy - Math.floor(hy)) * (H + 80) + t * 150) % (H + 80)) - 40;
    ctx.save();
    ctx.translate(x + Math.sin(t * 2 + i) * 16, y);
    ctx.rotate(t * 2 + i);
    ctx.beginPath(); rr(ctx, -7, -4, 14, 8, 2);
    fs(ctx, cols[i % cols.length], 0);
    ctx.restore();
  }
}

// hoja de calendario
function hojaCalendario(ctx, x, y, s, dia, mes, opt = {}) {
  const w = 190 * s, h = 210 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 14 * s); fs(ctx, '#f6efdd', 5 * s);
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, 52 * s, 14 * s); fs(ctx, opt.cab || '#c8372d', 5 * s);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.font = `700 ${26 * s}px Poppins`;
  ctx.fillText(mes, x, y - h / 2 + 27 * s);
  ctx.fillStyle = OUT; ctx.font = `700 ${86 * s}px Poppins`;
  ctx.fillText(dia, x, y + 26 * s);
  if (opt.tachado) {
    ctx.strokeStyle = '#c8372d'; ctx.lineWidth = 12 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - w * 0.38, y - h * 0.3); ctx.lineTo(x + w * 0.38, y + h * 0.38); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w * 0.38, y - h * 0.3); ctx.lineTo(x - w * 0.38, y + h * 0.38); ctx.stroke();
  }
}

// copa de brindis
function copa(ctx, x, yBase, s, rot, opt = {}) {
  // contorno claro: sobre el cielo de noche el contorno oscuro desaparece
  const borde = opt.borde || '#e8f1fb';
  ctx.save(); ctx.translate(x, yBase); ctx.rotate(rot || 0);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // copa
  ctx.beginPath();
  ctx.moveTo(-30 * s, -104 * s);
  ctx.lineTo(30 * s, -104 * s);
  ctx.quadraticCurveTo(24 * s, -54 * s, 0, -46 * s);
  ctx.quadraticCurveTo(-24 * s, -54 * s, -30 * s, -104 * s);
  ctx.closePath();
  ctx.fillStyle = opt.vidrio || 'rgba(190,220,245,0.3)'; ctx.fill();
  // líquido
  ctx.save(); ctx.clip();
  ctx.beginPath(); rr(ctx, -34 * s, -92 * s, 68 * s, 50 * s, 2);
  ctx.fillStyle = opt.liquido || '#ffd05a'; ctx.fill();
  ctx.restore();
  ctx.strokeStyle = borde; ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(-30 * s, -104 * s);
  ctx.lineTo(30 * s, -104 * s);
  ctx.quadraticCurveTo(24 * s, -54 * s, 0, -46 * s);
  ctx.quadraticCurveTo(-24 * s, -54 * s, -30 * s, -104 * s);
  ctx.closePath(); ctx.stroke();
  // pie
  ctx.lineWidth = 7 * s;
  ctx.beginPath(); ctx.moveTo(0, -46 * s); ctx.lineTo(0, -12 * s); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -8 * s, 26 * s, 8 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(190,220,245,0.45)'; ctx.fill();
  ctx.lineWidth = 5 * s; ctx.stroke();
  // brillo
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(-17 * s, -96 * s); ctx.lineTo(-11 * s, -62 * s); ctx.stroke();
  ctx.restore();
}

// flecha curva con un rótulo de horas
function flechaHoras(ctx, x1, y1, x2, y2, texto, opt = {}) {
  const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - (opt.alto || 90);
  ctx.save();
  ctx.strokeStyle = opt.col || T.oro; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
  // punta
  const ang = Math.atan2(y2 - my, x2 - mx);
  ctx.translate(x2, y2); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, -11); ctx.lineTo(-22, 11); ctx.closePath();
  fs(ctx, opt.col || T.oro, 0);
  ctx.restore();
  if (texto) P.labelChip(ctx, texto, mx, my + 18, { size: opt.size || 30, bg: opt.bg || 'rgba(28,16,48,0.92)', fg: opt.fg || '#ffd84d' });
}

// rótulo de huso horario
function husoChip(ctx, texto, x, y, col) {
  return P.labelChip(ctx, texto, x, y, { size: 28, bg: col || 'rgba(123,63,228,0.96)' });
}

module.exports = {
  T, cieloFiesta, cieloAmanecer, estrellas, globo, mapaMundi, lineaFecha, marca,
  relojGrande, atolon, palmaCorta, islote, marPlano, fuegos, confeti,
  hojaCalendario, copa, flechaHoras, husoChip,
};
