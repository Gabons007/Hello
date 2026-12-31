'use strict';
// Mapa mundi de verdad: costas de Natural Earth (world-atlas, 110m) en
// proyección equirectangular, con husos horarios de 15 grados, la línea
// internacional de cambio de fecha y marcadores por longitud/latitud.
// Se dibuja con el mismo lenguaje plano que el resto del motor.
const { rr, fs, ell, OUT } = require('./art.js');
const topo = require('world-atlas/land-110m.json');
const { feature } = require('topojson-client');

const LAND = feature(topo, topo.objects.land).features[0].geometry.coordinates;

const T = {
  mar: '#16405c',
  marOsc: '#0e2c42',
  tierra: '#4f8a52',
  tierraOsc: '#3c6e41',
  reja: 'rgba(255,255,255,0.13)',
  oro: '#ffd84d',
};

// ventana por defecto: el atlas de toda la vida, de -180 a 180
function proj(lon, lat, v, x, y, w, h) {
  let L = lon;
  while (L < v.lon0) L += 360;
  while (L > v.lon0 + 360) L -= 360;
  return [x - w / 2 + ((L - v.lon0) / (v.lon1 - v.lon0)) * w,
          y - h / 2 + ((v.lat1 - lat) / (v.lat1 - v.lat0)) * h];
}

function vista(opt = {}) {
  return {
    lon0: opt.lon0 == null ? -180 : opt.lon0,
    lon1: opt.lon1 == null ? 180 : opt.lon1,
    lat0: opt.lat0 == null ? -60 : opt.lat0,
    lat1: opt.lat1 == null ? 84 : opt.lat1,
  };
}

// dibuja las costas, partiendo los anillos que cruzan el borde de la ventana
function costas(ctx, x, y, w, h, v, opt = {}) {
  const span = v.lon1 - v.lon0;
  ctx.beginPath();
  for (const poly of LAND) {
    for (const ring of poly) {
      let prev = null;
      let abierto = false;
      for (const [lon, lat] of ring) {
        const p = proj(lon, lat, v, x, y, w, h);
        if (prev && Math.abs(p[0] - prev[0]) > (w * 0.5)) {
          // el anillo salta de un borde al otro: corta y empieza de nuevo
          abierto = false;
        }
        if (!abierto) { ctx.moveTo(p[0], p[1]); abierto = true; }
        else ctx.lineTo(p[0], p[1]);
        prev = p;
      }
      ctx.closePath();
    }
  }
  ctx.fillStyle = opt.tierra || T.tierra;
  ctx.fill('evenodd');
  ctx.strokeStyle = opt.costa || 'rgba(16,28,24,0.55)';
  ctx.lineWidth = opt.lw || 1.6;
  ctx.stroke();
  return span;
}

// husos horarios: franjas verticales de 15 grados
function husos(ctx, x, y, w, h, v, opt = {}) {
  const paso = 15;
  const ini = Math.ceil(v.lon0 / paso) * paso;
  ctx.save();
  for (let L = ini; L <= v.lon1; L += paso) {
    const px = x - w / 2 + ((L - v.lon0) / (v.lon1 - v.lon0)) * w;
    const banda = Math.round((L - v.lon0) / paso) % 2 === 0;
    if (opt.bandas !== false && banda) {
      const pw = (paso / (v.lon1 - v.lon0)) * w;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(px, y - h / 2, Math.min(pw, x + w / 2 - px), h);
    }
    ctx.strokeStyle = opt.reja || T.reja; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(px, y - h / 2); ctx.lineTo(px, y + h / 2); ctx.stroke();
  }
  // ecuador
  const pe = proj(v.lon0, 0, v, x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.8;
  ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(x - w / 2, pe[1]); ctx.lineTo(x + w / 2, pe[1]); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

// el mapa completo, en su marco
function mapa(ctx, x, y, w, h, opt = {}) {
  const v = vista(opt);
  ctx.save();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 14);
  ctx.fillStyle = opt.mar || T.mar; ctx.fill();
  ctx.save();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 14); ctx.clip();
  if (opt.husos) husos(ctx, x, y, w, h, v, opt);
  costas(ctx, x, y, w, h, v, opt);
  if (opt.dibuja) opt.dibuja(ctx, (lon, lat) => proj(lon, lat, v, x, y, w, h), v);
  ctx.restore();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 14);
  ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.restore();
  return (lon, lat) => proj(lon, lat, v, x, y, w, h);
}

// trazado aproximado de la línea internacional de cambio de fecha,
// en longitudes continuas hacia el este (180 -> 191 = -169)
const IDL = [
  [180, 84], [180, 76], [191, 70.5], [191, 66.5], [169.9, 64.5], [169.9, 56],
  [180, 50], [180, 2], [206.5, 2], [206.5, -11], [180, -11], [180, -16],
  [187.5, -16], [187.5, -30], [180, -30], [180, -60],
];

// traza la polilínea cortándola cuando salta de un borde al otro del mapa,
// que es lo que pasa en el mapa mundi completo con las longitudes > 180
function traza(ctx, pr, pts, n, salto) {
  let prev = null, abierto = false;
  for (let i = 0; i < n; i++) {
    const p = pr(pts[i][0], pts[i][1]);
    if (prev && Math.abs(p[0] - prev[0]) > salto) abierto = false;
    if (!abierto) { ctx.moveTo(p[0], p[1]); abierto = true; } else ctx.lineTo(p[0], p[1]);
    prev = p;
  }
}

function lineaFecha(ctx, pr, k, opt = {}) {
  // en el mapa mundi completo el zigzag no cabe: se dibuja recta en el 180
  const pts = opt.recta ? [[180, 84], [180, -60]] : IDL;
  const n = Math.max(2, Math.round(pts.length * Math.min(1, k == null ? 1 : k)));
  const salto = opt.salto || 1e9;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(28,16,48,0.85)'; ctx.lineWidth = (opt.lw || 6) + 5;
  ctx.beginPath(); traza(ctx, pr, pts, n, salto); ctx.stroke();
  ctx.setLineDash(opt.solida ? [] : [15, 11]);
  ctx.strokeStyle = opt.col || T.oro; ctx.lineWidth = opt.lw || 6;
  ctx.beginPath(); traza(ctx, pr, pts, n, salto); ctx.stroke();
  ctx.restore();
}

// la línea como estaba antes de que Kiribati la moviera en 1995:
// recta por el meridiano 180 a la altura de las Line Islands
const IDL_1994 = [
  [180, 84], [180, 76], [191, 70.5], [191, 66.5], [169.9, 64.5], [169.9, 56],
  [180, 50], [180, -16], [187.5, -16], [187.5, -30], [180, -30], [180, -60],
];
function lineaFecha1994(ctx, pr, opt = {}) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.setLineDash([9, 9]);
  ctx.strokeStyle = opt.col || 'rgba(214,214,236,0.55)'; ctx.lineWidth = opt.lw || 5;
  ctx.beginPath(); traza(ctx, pr, IDL_1994, IDL_1994.length, opt.salto || 1e9);
  ctx.stroke();
  ctx.restore();
}

// chincheta en una coordenada real
function punto(ctx, pr, lon, lat, col, t, s) {
  const [px, py] = pr(lon, lat);
  const k = 1 + 0.2 * Math.sin((t || 0) * 5);
  ctx.save();
  ctx.shadowColor = col; ctx.shadowBlur = 18;
  ell(ctx, px, py, 9 * (s || 1) * k, 9 * (s || 1) * k, col, 3.5);
  ctx.restore();
  return [px, py];
}

// etiqueta pegada a un punto del mapa
function etiqueta(ctx, px, py, texto, opt = {}) {
  const size = opt.size || 22;
  ctx.font = `700 ${size}px Poppins`;
  const w = ctx.measureText(texto).width + 26, h = size + 16;
  const dx = opt.dx || 0, dy = opt.dy == null ? -30 : opt.dy;
  ctx.beginPath(); rr(ctx, px + dx - w / 2, py + dy - h / 2, w, h, h / 2);
  fs(ctx, opt.bg || 'rgba(28,16,48,0.94)', 2.5);
  ctx.fillStyle = opt.fg || '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, px + dx, py + dy + 1);
  ctx.strokeStyle = opt.bg2 || 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + dx, py + dy + h / 2); ctx.stroke();
}

module.exports = { T, mapa, lineaFecha, lineaFecha1994, punto, etiqueta, proj, vista, IDL };
