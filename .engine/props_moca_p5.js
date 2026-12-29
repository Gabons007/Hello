'use strict';
// Andrea, la de Moca — props propios de la PARTE 5 (final).
// La caseta del sereno, el libro abierto en primer plano con un número en vez
// de nombre, el papá pintando la cruz en el patio, la cruz blanca recién
// pintada, la tumba sin nombre con flores y el panel de "qué queda hoy".
const A = require('./art.js');
const { C, rr, fs, ell } = A;

// ------------------------------------------- interior de la caseta del sereno
// Cuartito de bloques con bombillo colgando, estante y ventana a la noche.
function casetaInterior(ctx, W, H, opt = {}) {
  // pared
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2c2140'); g.addColorStop(1, '#3b2c40');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // hiladas de bloques
  ctx.strokeStyle = 'rgba(20,12,36,0.30)'; ctx.lineWidth = 3;
  for (let y = 120; y < H * 0.72; y += 76) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    const off = ((y / 76) % 2) * 92;
    for (let x = off; x < W; x += 184) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 76); ctx.stroke();
    }
  }
  // ventana a la noche
  if (opt.ventana !== false) {
    const wx = opt.vx == null ? 560 : opt.vx, wy = opt.vy == null ? 300 : opt.vy;
    ctx.beginPath(); rr(ctx, wx - 92, wy - 76, 184, 152, 8);
    fs(ctx, '#140c2a', 7);
    ctx.strokeStyle = 'rgba(28,16,48,0.9)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(wx, wy - 76); ctx.lineTo(wx, wy + 76); ctx.stroke();
    ell(ctx, wx + 40, wy - 34, 15, 15, '#e6ecff', 0);
  }
  // bombillo colgando
  if (opt.bombillo !== false) {
    const bx = opt.bx == null ? 210 : opt.bx;
    ctx.strokeStyle = '#2b2238'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx, 232); ctx.stroke();
    ctx.save();
    ctx.shadowColor = 'rgba(255,214,130,0.95)'; ctx.shadowBlur = 46;
    ell(ctx, bx, 252, 24, 28, '#ffe6a8', 5);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.17;
    const gg = ctx.createRadialGradient(bx, 252, 10, bx, 252, 380);
    gg.addColorStop(0, '#ffdd92'); gg.addColorStop(1, 'rgba(255,221,146,0)');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(bx, 252, 380, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // mesa de trabajo
  if (opt.mesa !== false) {
    const my = opt.my == null ? 880 : opt.my;
    ctx.beginPath(); rr(ctx, 40, my, W - 80, 34, 8);
    fs(ctx, '#7a5336', 6);
    ctx.beginPath(); rr(ctx, 86, my + 34, 26, 170, 6); fs(ctx, '#5f3f29', 5);
    ctx.beginPath(); rr(ctx, W - 112, my + 34, 26, 170, 6); fs(ctx, '#5f3f29', 5);
  }
  // suelo
  ctx.fillStyle = '#241a33'; ctx.fillRect(0, H * 0.84, W, H * 0.16);
}

// --------------------------- libro abierto en primer plano: nombre vs. número
// Dos columnas: a la izquierda, nombres escritos; a la derecha, el renglón de
// la tumba vieja, con un número y el hueco del nombre en blanco.
function libroCerca(ctx, x, y, s, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(opt.rot || 0.02);
  const w = 560 * s, h = 360 * s;
  ctx.beginPath(); rr(ctx, -w / 2 - 12 * s, -h / 2 - 10 * s, w + 24 * s, h + 20 * s, 14 * s);
  fs(ctx, '#5c3a2e', 6 * s);
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 9 * s);
  fs(ctx, '#f4ecda', 5.5 * s);
  ctx.strokeStyle = 'rgba(28,16,48,0.40)'; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(0, -h / 2 + 12 * s); ctx.lineTo(0, h / 2 - 12 * s); ctx.stroke();
  // cabecera de columnas
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(21 * s)}px Poppins`;
  ctx.fillStyle = 'rgba(40,28,60,0.72)';
  ctx.textAlign = 'center';
  ctx.fillText('NOMBRE', -w / 4, -h / 2 + 34 * s);
  ctx.fillText('NÚMERO', w / 4, -h / 2 + 34 * s);
  ctx.strokeStyle = 'rgba(28,16,48,0.28)'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(-w / 2 + 20 * s, -h / 2 + 52 * s); ctx.lineTo(w / 2 - 20 * s, -h / 2 + 52 * s); ctx.stroke();
  // renglones
  const filas = 6, y0 = -h / 2 + 86 * s, sep = 44 * s;
  const marcado = opt.fila == null ? 4 : opt.fila;
  ctx.lineCap = 'round';
  for (let i = 0; i < filas; i++) {
    const ly = y0 + i * sep;
    ctx.strokeStyle = 'rgba(28,16,48,0.20)'; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.moveTo(-w / 2 + 24 * s, ly + 14 * s); ctx.lineTo(-18 * s, ly + 14 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18 * s, ly + 14 * s); ctx.lineTo(w / 2 - 24 * s, ly + 14 * s); ctx.stroke();
    if (i === marcado) continue;
    // nombre garabateado
    ctx.strokeStyle = 'rgba(40,28,60,0.70)'; ctx.lineWidth = 4.5 * s;
    const len = (w / 2 - 80 * s) * (0.5 + ((i * 7) % 5) / 11);
    ctx.beginPath(); ctx.moveTo(-w / 2 + 34 * s, ly + 4 * s); ctx.lineTo(-w / 2 + 34 * s + len, ly + 4 * s); ctx.stroke();
    // guion en la columna del número
    ctx.beginPath(); ctx.moveTo(w / 4 - 14 * s, ly + 4 * s); ctx.lineTo(w / 4 + 14 * s, ly + 4 * s); ctx.stroke();
  }
  // el renglón de la tumba vieja
  const ly = y0 + marcado * sep;
  ctx.save();
  ctx.shadowColor = 'rgba(255,216,77,0.9)'; ctx.shadowBlur = 26;
  ctx.beginPath(); rr(ctx, -w / 2 + 24 * s, ly - 18 * s, w - 48 * s, 40 * s, 7 * s);
  ctx.lineWidth = 4.5 * s; ctx.strokeStyle = 'rgba(255,216,77,0.95)'; ctx.stroke();
  ctx.restore();
  // hueco del nombre, vacío
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(23 * s)}px Poppins`;
  ctx.fillStyle = 'rgba(120,104,140,0.85)';
  ctx.fillText(opt.vacioTxt || '—', -w / 4, ly + 3 * s);
  // el número
  ctx.font = `700 ${Math.round(34 * s)}px Poppins`;
  ctx.fillStyle = '#8c3a34';
  ctx.fillText(opt.numero || '0417', w / 4, ly + 3 * s);
  ctx.restore();
}

// ----------------------------------------- el papá pintando la cruz de blanco
// Mismo aspecto que en las partes anteriores: camisa azul oscura, pantalón
// oscuro. Aquí, agachado, con brocha y cubeta de pintura blanca.
function papaPintando(ctx, o) {
  const { x, y } = o;
  const s = o.s || 1;
  const t = o.t || 0;
  A.person(ctx, {
    x, y, s, t,
    shirt: '#2f3a52', pants: '#22283a', skin: C.skin[2],
    hair: '#241326', shoe: '#231c2c',
    pose: 'stand', flip: o.flip, mood: o.mood || 'calm',
  });
  // cruz apoyada delante, a medio pintar
  const cx = x + (o.flip ? -1 : 1) * 104 * s;
  cruzBlanca(ctx, cx, y - 6 * s, s * 0.95, { pintado: o.pintado == null ? 0.6 : o.pintado });
  // brocha en la mano
  const bx = x + (o.flip ? -1 : 1) * 62 * s;
  const by = y - 150 * s + Math.sin(t * 3.4) * 7 * s;
  ctx.save(); ctx.translate(bx, by); ctx.rotate((o.flip ? -1 : 1) * 0.5);
  ctx.beginPath(); rr(ctx, -6 * s, 0, 12 * s, 46 * s, 5 * s); fs(ctx, '#8a5a32', 4 * s);
  ctx.beginPath(); rr(ctx, -13 * s, 40 * s, 26 * s, 30 * s, 4 * s); fs(ctx, '#f2efe6', 4 * s);
  ctx.restore();
}

// ------------------------------------------------- cruz de madera blanca
// pintado = 0..1, cuánta parte lleva ya la mano de pintura blanca.
function cruzBlanca(ctx, x, y, s, opt = {}) {
  const alto = 168 * s, ancho = 112 * s, gr = 22 * s;
  const viejo = '#8a5a32';
  const k = opt.pintado == null ? 1 : opt.pintado;
  // palo vertical
  ctx.beginPath(); rr(ctx, x - gr / 2, y - alto, gr, alto, 4 * s); fs(ctx, viejo, 5 * s);
  ctx.beginPath(); rr(ctx, x - ancho / 2, y - alto + 46 * s, ancho, gr, 4 * s); fs(ctx, viejo, 5 * s);
  // mano de blanco, de abajo hacia arriba
  if (k > 0) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x - ancho, y - alto * k, ancho * 2, alto * k + 4 * s); ctx.clip();
    ctx.beginPath(); rr(ctx, x - gr / 2, y - alto, gr, alto, 4 * s); fs(ctx, '#f4f1e8', 5 * s);
    if (k > 0.72) { ctx.beginPath(); rr(ctx, x - ancho / 2, y - alto + 46 * s, ancho, gr, 4 * s); fs(ctx, '#f4f1e8', 5 * s); }
    ctx.restore();
  }
  if (opt.glow) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,255,255,0.75)'; ctx.shadowBlur = 28;
    ctx.beginPath(); rr(ctx, x - gr / 2, y - alto, gr, alto, 4 * s);
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.stroke();
    ctx.restore();
  }
}

// ----------------------------------------- cubeta de pintura blanca abierta
function cubetaPintura(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x - 36 * s, y - 52 * s); ctx.lineTo(x + 36 * s, y - 52 * s);
  ctx.lineTo(x + 28 * s, y); ctx.lineTo(x - 28 * s, y); ctx.closePath();
  fs(ctx, '#9aa2b1', 5 * s);
  ell(ctx, x, y - 52 * s, 36 * s, 11 * s, '#f4f1e8', 4.5 * s);
  ctx.strokeStyle = '#6b6476'; ctx.lineWidth = 4.5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y - 56 * s, 34 * s, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
}

// ------------------------------------- tumba sin nombre, ahora con flores
function tumbaConFlores(ctx, x, y, s, opt = {}) {
  // lápida vieja, sin letras
  const w = 150 * s, h = 112 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h, w, h, 10 * s);
  fs(ctx, opt.col || '#8d8678', 5.5 * s);
  ctx.strokeStyle = 'rgba(28,16,48,0.30)'; ctx.lineWidth = 3 * s;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 20 * s, y - h + 34 * s + i * 22 * s);
    ctx.lineTo(x + w / 2 - 20 * s, y - h + 34 * s + i * 22 * s);
    ctx.stroke();
  }
  // montículo de tierra
  ell(ctx, x, y + 6 * s, 96 * s, 20 * s, '#5a3d2c', 5 * s);
  // ramo de flores apoyado
  if (opt.flores !== false) {
    const fx = x + 6 * s, fy = y - 6 * s;
    ctx.strokeStyle = '#3d6b41'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(fx + i * 6 * s, fy);
      ctx.lineTo(fx + i * 26 * s, fy - 58 * s);
      ctx.stroke();
    }
    const cols = ['#d4493f', '#ffd84d', '#e86aa0'];
    for (let i = -1; i <= 1; i++) {
      const px = fx + i * 26 * s, py = fy - 58 * s;
      for (let p = 0; p < 5; p++) {
        const an = (p / 5) * Math.PI * 2;
        ell(ctx, px + Math.cos(an) * 13 * s, py + Math.sin(an) * 13 * s, 10 * s, 10 * s, cols[i + 1], 3.5 * s);
      }
      ell(ctx, px, py, 8 * s, 8 * s, '#fff3c9', 3.5 * s);
    }
  }
}

// --------------------------------------- panel de cierre "qué queda hoy"
function panelCierre(ctx, x, y, w, h, titulo, lineas, opt = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(123,63,228,0.55)'; ctx.shadowBlur = 26;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 20);
  fs(ctx, opt.bg || 'rgba(30,18,56,0.93)', 0);
  ctx.restore();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 20);
  ctx.lineWidth = 4; ctx.strokeStyle = opt.borde || 'rgba(205,180,255,0.85)'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 32px Poppins';
  ctx.fillStyle = '#ffd84d';
  ctx.fillText(titulo, x, y - h / 2 + 46);
  ctx.font = '700 26px Poppins';
  ctx.fillStyle = '#ffffff';
  lineas.forEach((l, i) => ctx.fillText(l, x, y - h / 2 + 104 + i * 40));
  ctx.restore();
}

module.exports = {
  casetaInterior, libroCerca, papaPintando, cruzBlanca, cubetaPintura,
  tumbaConFlores, panelCierre,
};
