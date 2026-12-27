'use strict';
// Piezas propias de "Andrea, la de Moca — Parte 3": la puerta de atrás vista
// desde el patio, el tanque de agua, el cuarto de Andrea, la sala de cine
// con el cartel de la película, la muchacha de los ataques y el curandero.
const A = require('./art.js');
const { rr, fs, ell, C } = A;

// ------------------------------------------------- patio de noche (fondo)
function patioNoche(ctx, W, H, hor, opt = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, hor + 60);
  g.addColorStop(0, opt.top || '#140c2a');
  g.addColorStop(1, opt.bot || '#2d1f4c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, hor + 60);
  // estrellas
  for (let i = 0; i < 26; i++) {
    const x = (i * 97) % W, y = 40 + ((i * 53) % Math.max(1, hor - 120));
    ell(ctx, x, y, 2.2, 2.2, 'rgba(255,255,255,0.45)', 0);
  }
  // monte lejano
  ctx.beginPath();
  ctx.moveTo(-20, hor + 10);
  ctx.quadraticCurveTo(W * 0.3, hor - 110, W * 0.62, hor + 4);
  ctx.quadraticCurveTo(W * 0.85, hor - 70, W + 20, hor + 14);
  ctx.lineTo(W + 20, hor + 70); ctx.lineTo(-20, hor + 70); ctx.closePath();
  fs(ctx, '#241a44', 0);
  // suelo de tierra del patio
  ctx.fillStyle = opt.suelo || '#3c2a22'; ctx.fillRect(0, hor, W, H - hor);
  ctx.strokeStyle = A.OUT; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, hor); ctx.lineTo(W, hor); ctx.stroke();
  // matas de hierba
  ctx.strokeStyle = 'rgba(92,109,74,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = (i * 131 + 30) % W, y = hor + 30 + ((i * 71) % Math.max(1, H - hor - 60));
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y - 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 7, y - 12); ctx.stroke();
  }
}

// --------------------------- pared trasera de la casa con puerta y escalón
// Vista desde el patio: la puerta de atrás, su escalón de cemento y la luz
// amarilla que se escapa por debajo.
function paredTrasera(ctx, x, yBase, s, opt = {}) {
  const w = 420 * s, h = 330 * s;
  // pared de tablas
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, h, 8 * s);
  fs(ctx, opt.col || '#4a3b66', 5 * s);
  ctx.strokeStyle = 'rgba(28,16,48,0.35)'; ctx.lineWidth = 3 * s;
  for (let i = 1; i < 7; i++) {
    const xx = x - w / 2 + (w / 7) * i;
    ctx.beginPath(); ctx.moveTo(xx, yBase - h + 6 * s); ctx.lineTo(xx, yBase - 6 * s); ctx.stroke();
  }
  // alero de zinc
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 26 * s, yBase - h);
  ctx.lineTo(x + w / 2 + 26 * s, yBase - h);
  ctx.lineTo(x + w / 2 + 14 * s, yBase - h - 30 * s);
  ctx.lineTo(x - w / 2 - 14 * s, yBase - h - 30 * s);
  ctx.closePath(); fs(ctx, opt.techo || '#6f3b43', 5 * s);
  // ventana encendida a un lado
  if (opt.ventana !== false) {
    const vx = x + 128 * s, vy = yBase - h + 70 * s;
    ctx.beginPath(); rr(ctx, vx - 46 * s, vy, 92 * s, 78 * s, 7 * s);
    fs(ctx, '#ffce63', 5 * s);
    ctx.strokeStyle = 'rgba(28,16,48,0.5)'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(vx, vy + 4 * s); ctx.lineTo(vx, vy + 74 * s); ctx.stroke();
  }
  // hueco de la puerta
  const px = x - 96 * s, pw = 156 * s, ph = 258 * s;
  const ab = opt.abierta == null ? 0 : opt.abierta;
  ctx.beginPath(); rr(ctx, px - pw / 2 - 12 * s, yBase - ph - 12 * s, pw + 24 * s, ph + 12 * s, 8 * s);
  fs(ctx, '#3b2b4f', 5 * s);
  if (ab > 0.02) {
    ctx.beginPath(); rr(ctx, px - pw / 2, yBase - ph, pw, ph, 4 * s);
    fs(ctx, opt.dentro || '#f0c05a', 4 * s);
    // silueta de Andrea recortada contra la luz, si se pide
    if (opt.silueta) {
      ctx.save();
      ctx.beginPath(); rr(ctx, px - pw / 2, yBase - ph, pw, ph, 4 * s); ctx.clip();
      ell(ctx, px, yBase - 150 * s, 30 * s, 44 * s, 'rgba(32,18,52,0.9)', 0);
      ell(ctx, px, yBase - 206 * s, 24 * s, 26 * s, 'rgba(32,18,52,0.9)', 0);
      ell(ctx, px - 24 * s, yBase - 218 * s, 11 * s, 11 * s, 'rgba(32,18,52,0.9)', 0);
      ell(ctx, px + 24 * s, yBase - 218 * s, 11 * s, 11 * s, 'rgba(32,18,52,0.9)', 0);
      ctx.restore();
    }
  }
  // hoja de la puerta
  ctx.save();
  ctx.translate(px - pw / 2, yBase);
  ctx.transform(1 - ab * 0.9, 0, -ab * 0.34, 1, 0, 0);
  ctx.beginPath(); rr(ctx, 0, -ph, pw, ph, 5 * s);
  fs(ctx, '#8a5f3a', 5 * s);
  ctx.strokeStyle = 'rgba(28,16,48,0.4)'; ctx.lineWidth = 3 * s;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo((pw / 4) * i, -ph + 10 * s); ctx.lineTo((pw / 4) * i, -10 * s); ctx.stroke();
  }
  ell(ctx, pw - 24 * s, -ph * 0.5, 9 * s, 9 * s, '#e0c05a', 4 * s);
  ctx.restore();
  // escalón de cemento
  ctx.beginPath(); rr(ctx, px - 112 * s, yBase, 224 * s, 34 * s, 6 * s);
  fs(ctx, '#9a9388', 5 * s);
  ctx.beginPath(); rr(ctx, px - 100 * s, yBase + 6 * s, 200 * s, 10 * s, 4 * s);
  fs(ctx, '#857e74', 0);
  return { px, escalonY: yBase };
}

// ------------------------------------------------- tanque de agua del patio
function tanqueAgua(ctx, x, yBase, s, opt = {}) {
  const w = 150 * s, h = 196 * s;
  ell(ctx, x, yBase + 4 * s, w * 0.58, 16 * s, 'rgba(28,16,48,0.3)', 0);
  // base de bloques
  ctx.beginPath(); rr(ctx, x - w / 2 - 10 * s, yBase - 34 * s, w + 20 * s, 34 * s, 5 * s);
  fs(ctx, '#6b6358', 5 * s);
  // cuerpo cilíndrico
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - 34 * s - h, w, h, 18 * s);
  fs(ctx, opt.col || '#2f6f8c', 5 * s);
  // aros
  ctx.strokeStyle = 'rgba(16,44,58,0.55)'; ctx.lineWidth = 5 * s;
  for (let i = 1; i < 4; i++) {
    const yy = yBase - 34 * s - h + (h / 4) * i;
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 6 * s, yy); ctx.lineTo(x + w / 2 - 6 * s, yy); ctx.stroke();
  }
  // tapa
  ell(ctx, x, yBase - 34 * s - h, w / 2, 17 * s, '#3c87a8', 5 * s);
  ell(ctx, x, yBase - 34 * s - h - 4 * s, 26 * s, 9 * s, '#235469', 4 * s);
  // tubo
  ctx.beginPath(); rr(ctx, x + w / 2 - 6 * s, yBase - 112 * s, 12 * s, 112 * s, 5 * s);
  fs(ctx, '#8a8f98', 4 * s);
}

// ------------------------------------------------------ cuarto de Andrea
// Interior pequeño: pared de tablas, ventana con luna, cama baja.
function cuarto(ctx, W, H, y, opt = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, y);
  g.addColorStop(0, '#1c1234'); g.addColorStop(1, opt.pared || '#3a2d55');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, y);
  ctx.strokeStyle = 'rgba(16,8,32,0.4)'; ctx.lineWidth = 3;
  for (let x = 56; x < W; x += 76) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y); ctx.stroke(); }
  // ventana con luna
  const vx = opt.vx == null ? 170 : opt.vx, vy = 300;
  ctx.beginPath(); rr(ctx, vx - 82, vy - 96, 164, 192, 8); fs(ctx, '#2a3a63', 6);
  ctx.save();
  ctx.beginPath(); rr(ctx, vx - 82, vy - 96, 164, 192, 8); ctx.clip();
  ell(ctx, vx + 34, vy - 42, 30, 30, '#e8e0c2', 0);
  ctx.restore();
  ctx.strokeStyle = A.OUT; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(vx, vy - 96); ctx.lineTo(vx, vy + 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(vx - 82, vy); ctx.lineTo(vx + 82, vy); ctx.stroke();
  // suelo
  ctx.fillStyle = opt.suelo || '#4e3a2a'; ctx.fillRect(0, y, W, H - y);
  ctx.strokeStyle = 'rgba(16,8,32,0.35)'; ctx.lineWidth = 3;
  for (let i = 1; i < 6; i++) {
    const yy = y + i * ((H - y) / 6);
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
  }
  ctx.strokeStyle = A.OUT; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
}

// cama baja de madera, vista de lado
function cama(ctx, x, yBase, s, opt = {}) {
  const w = 360 * s, h = 92 * s;
  ell(ctx, x, yBase + 4 * s, w * 0.5, 14 * s, 'rgba(28,16,48,0.28)', 0);
  // patas
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); rr(ctx, x + sgn * (w / 2 - 22 * s) - 9 * s, yBase - 40 * s, 18 * s, 40 * s, 4 * s);
    fs(ctx, '#5f4229', 4.5 * s);
  }
  // colchón
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - h, w, 54 * s, 14 * s);
  fs(ctx, opt.sabana || '#cfc6dd', 5 * s);
  // cabecero
  ctx.beginPath(); rr(ctx, x - w / 2 - 14 * s, yBase - h - 92 * s, 26 * s, 112 * s, 8 * s);
  fs(ctx, '#7a5433', 5 * s);
  // almohada
  ctx.beginPath(); rr(ctx, x - w / 2 + 22 * s, yBase - h - 10 * s, 108 * s, 40 * s, 16 * s);
  fs(ctx, '#e6e0ee', 4.5 * s);
  // pliegue de la sábana
  ctx.strokeStyle = 'rgba(28,16,48,0.22)'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x - 30 * s, yBase - h + 16 * s); ctx.lineTo(x + w / 2 - 20 * s, yBase - h + 24 * s); ctx.stroke();
}

// ------------------------------------------------ cartel de cine con marco
function carteleraCine(ctx, x, y, s, opt = {}) {
  const w = 300 * s, h = 420 * s;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.beginPath(); rr(ctx, x - w / 2 - 14 * s, y - h / 2 - 14 * s, w + 28 * s, h + 28 * s, 14 * s);
  fs(ctx, '#2a1c3c', 5 * s);
  ctx.restore();
  // lámina del cartel
  const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, '#2b1540'); g.addColorStop(1, '#6a2230');
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 8 * s);
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 4.5 * s; ctx.strokeStyle = A.OUT; ctx.stroke();
  ctx.save();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 8 * s); ctx.clip();
  // niebla baja
  ell(ctx, x, y + h * 0.34, w * 0.8, 70 * s, 'rgba(210,190,255,0.14)', 0);
  // cruz silueteada en el cartel
  const cy = y + h * 0.16;
  ctx.beginPath(); rr(ctx, x - 13 * s, cy - 150 * s, 26 * s, 170 * s, 5 * s); fs(ctx, '#1a0f28', 4 * s);
  ctx.beginPath(); rr(ctx, x - 58 * s, cy - 112 * s, 116 * s, 24 * s, 6 * s); fs(ctx, '#1a0f28', 4 * s);
  ctx.restore();
  // título
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd84d';
  ctx.font = `700 ${Math.round(58 * s)}px Poppins`;
  ctx.fillText(opt.titulo || 'ANDREA', x, y - h / 2 + 52 * s);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${Math.round(24 * s)}px Poppins`;
  ctx.fillText(opt.pie || '2005', x, y + h / 2 - 40 * s);
}

// ------------------------------------------- muchacha con ataques (sentada)
function muchacha(ctx, o) {
  const { x, y } = o;
  const s = (o.s || 1) * 0.78;
  const t = o.t || 0;
  const tr = o.temblor ? Math.sin(t * 22) * 2.4 : 0;
  ctx.save();
  ctx.translate(tr, 0);
  ell(ctx, x, y + 4 * s, 44 * s, 11 * s, 'rgba(28,16,48,0.25)', 0);
  const legH = 84 * s, torsoH = 92 * s, ty = y - legH - torsoH;
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); rr(ctx, x + sgn * 17 * s - 13 * s, y - legH, 26 * s, legH, 12 * s);
    fs(ctx, '#3a3350', 5 * s);
  }
  ctx.beginPath(); rr(ctx, x - 37 * s, ty, 74 * s, torsoH + 14 * s, 22 * s);
  fs(ctx, o.col || '#8c5f86', 5 * s);
  for (const sgn of [-1, 1]) {
    ctx.save();
    ctx.translate(x + sgn * 33 * s, ty + 18 * s);
    ctx.rotate(sgn * (0.3 + (o.temblor ? Math.sin(t * 18 + sgn) * 0.12 : 0)));
    ctx.beginPath(); rr(ctx, -11 * s, -6 * s, 22 * s, 76 * s, 11 * s); fs(ctx, o.col || '#8c5f86', 5 * s);
    ell(ctx, 0, 76 * s, 12 * s, 12 * s, C.skin[1], 4.5 * s);
    ctx.restore();
  }
  // cabeza, echada atrás
  const hx = x, hy = ty - 42 * s;
  ctx.save();
  ctx.translate(hx, hy); ctx.rotate(o.temblor ? -0.18 : 0); ctx.translate(-hx, -hy);
  ell(ctx, hx, hy, 42 * s, 46 * s, C.skin[1], 5 * s);
  // pelo recogido
  ctx.beginPath();
  ctx.ellipse(hx, hy - 20 * s, 44 * s, 30 * s, 0, Math.PI, 0);
  fs(ctx, '#2a1726', 5 * s);
  ell(ctx, hx + 44 * s, hy - 8 * s, 15 * s, 16 * s, '#2a1726', 4.5 * s);
  // ojos cerrados y boca abierta
  ctx.strokeStyle = A.OUT; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  for (const sgn of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(hx + sgn * 16 * s - 9 * s, hy - 2 * s);
    ctx.lineTo(hx + sgn * 16 * s + 9 * s, hy - 2 * s);
    ctx.stroke();
  }
  ell(ctx, hx, hy + 22 * s, 11 * s, 14 * s, '#45212f', 4.5 * s);
  ctx.restore();
  ctx.restore();
}

// ----------------------------------------------------------- el curandero
function curandero(ctx, o) {
  const { x, y } = o;
  const s = (o.s || 1);
  const t = o.t || 0;
  A.person(ctx, {
    x, y, s: s * 0.95, t,
    shirt: '#c9b48a', pants: '#4a3a2c', skin: C.skin[2],
    shoe: '#3a2a1e', pose: o.pose || 'stand', flip: o.flip,
  });
  const hs = s * 0.95;
  const hy = y - 86 * hs - 92 * hs - 42 * hs;
  // sombrero de cana
  ctx.beginPath();
  ctx.ellipse(x, hy - 26 * hs, 66 * hs, 15 * hs, 0, 0, Math.PI * 2);
  fs(ctx, '#d8bb77', 5 * hs);
  ctx.beginPath(); rr(ctx, x - 30 * hs, hy - 58 * hs, 60 * hs, 34 * hs, 10 * hs);
  fs(ctx, '#c9a862', 5 * hs);
  // barba
  ctx.beginPath();
  ctx.ellipse(x, hy + 26 * hs, 30 * hs, 24 * hs, 0, 0, Math.PI);
  fs(ctx, '#d6d0c4', 4.5 * hs);
  // humo de la vela que lleva
  if (o.vela) {
    const vx = x + 56 * hs, vy = y - 96 * hs;
    ctx.beginPath(); rr(ctx, vx - 9 * hs, vy - 34 * hs, 18 * hs, 34 * hs, 4 * hs);
    fs(ctx, '#e8e4dc', 4 * hs);
    ctx.save();
    ctx.shadowColor = 'rgba(255,196,84,0.9)'; ctx.shadowBlur = 24;
    ell(ctx, vx, vy - 42 * hs, 6 * hs, 11 * hs * (1 + Math.sin(t * 9) * 0.16), '#ffd84d', 0);
    ctx.restore();
  }
}

// ------------------------------------------- mano colocando algo (primer plano)
function manoConCruz(ctx, x, y, s, opt = {}) {
  // antebrazo
  ctx.save();
  ctx.translate(x, y); ctx.rotate(opt.rot || -0.35);
  ctx.beginPath(); rr(ctx, -26 * s, 0, 52 * s, 210 * s, 26 * s);
  fs(ctx, opt.manga || '#5b3d6e', 5 * s);
  // mano
  ell(ctx, 0, -6 * s, 34 * s, 36 * s, C.skin[1], 5 * s);
  // dedos cerrados sobre el palo
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); rr(ctx, -30 * s + i * 20 * s, -24 * s, 17 * s, 26 * s, 8 * s);
    fs(ctx, C.skin[1], 4.5 * s);
  }
  ctx.restore();
}

module.exports = {
  patioNoche, paredTrasera, tanqueAgua, cuarto, cama,
  carteleraCine, muchacha, curandero, manoConCruz,
};
