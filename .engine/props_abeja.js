'use strict';
// Props del dato "por qué se muere la abeja cuando te pica".
const A = require('./art.js');
const { rr, fs, ell, OUT } = A;
const T = {
  miel: '#ffb92e', mielOsc: '#e08a12', negro: '#33203f', pelo: '#ffd98a',
  ala: 'rgba(214,240,255,0.72)', tripa: '#ef7f86', tripaOsc: '#b8435a',
  veneno: '#b6ec4a', venenoOsc: '#6ea51c', saco: '#f3e7a0',
  piel: '#c98a5c', pielOsc: '#a5663d', dermis: '#e08d7c', grasa: '#f5cf7d',
};
function grad(ctx, y0, y1, st) { const g = ctx.createLinearGradient(0, y0, 0, y1); st.forEach(([p, c]) => g.addColorStop(p, c)); return g; }
function fondo(ctx, W, H, k) {
  const P = { noche: ['#170d38', '#41206e', '#8a3a7a'], tarde: ['#35195f', '#a2406f', '#ff9a52'], rojo: ['#2a0a2b', '#7d1740', '#d8433f'], verde: ['#0d1f2e', '#14503f', '#4f8f2c'] }[k || 'noche'];
  ctx.fillStyle = grad(ctx, 0, H, [[0, P[0]], [0.55, P[1]], [1, P[2]]]); ctx.fillRect(-400, -400, W + 800, H + 800);
}
function rayos(ctx, x, y, t, col, n) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.25); ctx.fillStyle = col || 'rgba(255,230,150,0.13)';
  for (let i = 0; i < (n || 12); i++) { ctx.rotate(Math.PI * 2 / (n || 12)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1500, -130); ctx.lineTo(1500, 130); ctx.fill(); }
  ctx.restore();
}
function halo(ctx, x, y, r, col) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
// punta en (0,0), hacia abajo; el cuerpo sube. n = nº de ganchos visibles (0-5)
function aguijon(ctx, x, y, s, rot, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
  const n = o.n == null ? 5 : o.n, L = 120;
  for (let i = 0; i < 5; i++) {
    const k = Math.max(0, Math.min(1, n - i)); if (k <= 0) continue;
    const yy = -18 - i * 18, w = 4 + i * 1.6;
    for (const g of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(g * w, yy + 5); ctx.lineTo(g * (w + 16 * k), yy - 13 * k); ctx.lineTo(g * w, yy - 9); ctx.closePath();
      fs(ctx, o.gancho || '#ff6a4d', 3);
    }
  }
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -L); ctx.lineTo(-13, -L); ctx.closePath(); fs(ctx, '#7b4a2c', 4);
  ctx.beginPath(); ctx.moveTo(-1, -16); ctx.lineTo(-6, -L + 6); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,220,170,0.6)'; ctx.stroke();
  if (o.saco) {
    const p = 1 + 0.13 * Math.sin((o.t || 0) * 9);
    // jirones
    ctx.lineCap = 'round';
    for (const [dx, h] of [[-16, 66], [2, 84], [18, 58]]) {
      ctx.beginPath(); ctx.moveTo(dx * 0.5, -L - 62); ctx.quadraticCurveTo(dx * 2.2, -L - 62 - h * 0.5, dx * 1.6 + Math.sin((o.t || 0) * 5 + dx) * 6, -L - 62 - h);
      ctx.lineWidth = 15; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = T.tripa; ctx.stroke();
    }
    ell(ctx, 0, -L - 34, 37 * p, 42 * (2 - p), T.saco, 5);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -L - 34, 35 * p, 40 * (2 - p), 0, 0, 7); ctx.clip();
    ctx.fillStyle = T.veneno; ctx.fillRect(-60, -L - 44 + 7 * Math.sin((o.t || 0) * 9), 120, 90); ctx.restore();
    ell(ctx, -13, -L - 50, 7, 10, 'rgba(255,255,255,0.75)', 0);
  }
  ctx.restore();
}
function cuerda(ctx, x0, y0, x1, y1, sag, w, t) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag; ctx.save(); ctx.lineCap = 'round';
  const path = () => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); };
  path(); ctx.lineWidth = w + 9; ctx.strokeStyle = OUT; ctx.stroke(); path(); ctx.lineWidth = w; ctx.strokeStyle = T.tripa; ctx.stroke();
  path(); ctx.lineWidth = w * 0.25; ctx.strokeStyle = '#ffc0bd'; ctx.stroke();
  for (const u of [0.25, 0.5, 0.74]) { const v = 1 - u; ell(ctx, v * v * x0 + 2 * v * u * cx + u * u * x1, v * v * y0 + 2 * v * u * cy + u * u * y1, w * 0.85, w * 0.72, T.tripa, 4); }
  ctx.restore();
}
// cola en (x,y); el cuerpo va hacia +x. o: s, rot, flip, cara(calm|susto|muerta), roto, sting, t
function abeja(ctx, o) {
  const t = o.t || 0; ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1);
  const fl = o.cara === 'muerta' ? 0.5 : Math.sin(t * 46);
  ctx.save(); ctx.translate(132, -28);
  for (const [r, l] of [[-2.35, 100], [-1.85, 118]]) {
    ctx.save(); ctx.rotate(r + fl * 0.24); ctx.beginPath(); ctx.ellipse(l * 0.52, 0, l * 0.56, 31, 0, 0, 7); fs(ctx, T.ala, 4.5);
    ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(l * 0.95, 0); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(28,16,48,0.35)'; ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  if (o.sting) aguijon(ctx, -58, 0, 0.5, Math.PI / 2, { n: 5 });
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const lx = 112 + i * 22, sw = Math.sin(t * 9 + i) * 7;
    ctx.beginPath(); ctx.moveTo(lx, 22); ctx.lineTo(lx - 12 + sw, 50); ctx.lineTo(lx - 2 + sw, 68); ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.stroke();
  }
  const ab = () => { ctx.beginPath(); ctx.moveTo(-4, 0); ctx.bezierCurveTo(18, -46, 96, -58, 122, -18); ctx.bezierCurveTo(132, 8, 112, 42, 78, 42); ctx.bezierCurveTo(42, 44, 14, 26, -4, 0); ctx.closePath(); };
  ab(); fs(ctx, T.miel, 0); ctx.save(); ab(); ctx.clip(); ctx.fillStyle = T.negro;
  for (const sx of [0, 36, 72]) { ctx.beginPath(); ctx.ellipse(sx + 6, 0, 10, 70, 0.12, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(66, -32, 46, 8, -0.1, 0, 7); ctx.fill(); ctx.restore(); ab(); fs(ctx, null, 5.5);
  if (o.roto) {
    ctx.beginPath(); ctx.moveTo(8, -26); ctx.lineTo(-10, -14); ctx.lineTo(4, -7); ctx.lineTo(-14, 3); ctx.lineTo(4, 9); ctx.lineTo(-8, 20); ctx.lineTo(16, 25); ctx.quadraticCurveTo(28, 0, 8, -26); ctx.closePath(); fs(ctx, T.tripaOsc, 4.5);
  }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ell(ctx, 142 + Math.cos(a) * 27, -4 + Math.sin(a) * 27, 11, 11, T.pelo, 4); }
  ell(ctx, 142, -4, 31, 31, T.pelo, 0);
  for (const g of [0, 1]) { ctx.beginPath(); ctx.moveTo(196, -20); ctx.quadraticCurveTo(206 + g * 12, -52, 226 + g * 10, -54 + g * 12); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(); ell(ctx, 226 + g * 10, -54 + g * 12, 5, 5, OUT, 0); }
  ell(ctx, 190, 2, 31, 33, T.mielOsc, 5.5);
  if (o.cara === 'muerta') {
    ctx.lineWidth = 6; ctx.strokeStyle = OUT;
    for (const ex of [180, 206]) { ctx.beginPath(); ctx.moveTo(ex - 7, -11); ctx.lineTo(ex + 7, 3); ctx.moveTo(ex + 7, -11); ctx.lineTo(ex - 7, 3); ctx.stroke(); }
  } else {
    const k = o.cara === 'susto' ? 1.28 : 1;
    for (const ex of [179, 206]) { ell(ctx, ex, -4, 12 * k, 14 * k, '#fff', 4); ell(ctx, ex + (o.mira || 0), -3, 5.5, 6.5, OUT, 0); }
    if (o.cara !== 'susto') { ctx.beginPath(); ctx.moveTo(168, -24); ctx.lineTo(188, -15); ctx.moveTo(216, -24); ctx.lineTo(198, -15); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); }
  }
  if (o.cara === 'susto') ell(ctx, 194, 21, 7, 9, OUT, 0); else { ctx.beginPath(); ctx.arc(194, 24, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); }
  ctx.restore();
}
// cabeza enorme; px,py = hacia dónde miran las pupilas (-1..1); hin = hinchazón de la nariz 0..1
function cara(ctx, x, y, s, o = {}) {
  ctx.beginPath(); rr(ctx, x - 70 * s, y + 52 * s, 140 * s, 160 * s, 34 * s); fs(ctx, o.camisa || '#2f8f9d', 6);
  ctx.beginPath(); rr(ctx, x - 13 * s, y + 30 * s, 26 * s, 32 * s, 8 * s); fs(ctx, '#a8683f', 6);
  A.head(ctx, { x, y, s, skin: A.C.skin[1], hair: '#241326', hairStyle: 'short', mood: o.mood || 'fear' });
  if (o.px != null) for (const g of [-1, 1]) {
    const ex = x + g * 11.4 * s, ey = y - 2 * s;
    ell(ctx, ex, ey, 10.6 * s, 13 * s, '#fff', 3 * s); ell(ctx, ex + o.px * 4.6 * s, ey + (o.py || 0) * 6 * s, 4.4 * s, 4.8 * s, OUT, 0);
    ell(ctx, ex + o.px * 4.6 * s + 1.5 * s, ey + (o.py || 0) * 6 * s - 1.8 * s, 1.3 * s, 1.3 * s, '#fff', 0);
  }
  const h = o.hin || 0; if (h > 0) { halo(ctx, x, y + 11 * s, 26 * s * h, 'rgba(255,60,50,0.55)'); ell(ctx, x - s, y + 11 * s, (5 + 8 * h) * s, (5 + 7 * h) * s, '#e8553f', 3 * s); ell(ctx, x - 4 * s, y + 8 * s, 2 * s, 1.4 * s * (1 + h), 'rgba(255,255,255,0.6)', 0); }
  for (let i = 0; i < (o.sudor || 0); i++) { const p = ((o.t || 0) * 0.9 + i * 0.37) % 1, g = i % 2 ? 1 : -1; ell(ctx, x + g * 27 * s, y - 24 * s + p * 46 * s, 2.2 * s, 3.4 * s, '#a8e4ff', 4); }
}
// corte de la piel: superficie en ys
function pielCorte(ctx, W, H, ys, hundir, hx) {
  const top = () => { ctx.beginPath(); ctx.moveTo(-300, ys); ctx.lineTo(hx - 110, ys); ctx.quadraticCurveTo(hx - 24, ys, hx, ys + hundir); ctx.quadraticCurveTo(hx + 24, ys, hx + 110, ys); ctx.lineTo(W + 300, ys); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); };
  top(); fs(ctx, T.piel, 0); ctx.save(); top(); ctx.clip();
  ctx.fillStyle = T.dermis; ctx.beginPath(); ctx.moveTo(-300, ys + 74); for (let x = -300; x <= W + 300; x += 40) ctx.quadraticCurveTo(x + 20, ys + 94, x + 40, ys + 74); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.fill();
  for (let i = 0; i < 26; i++) ell(ctx, -60 + (i % 9) * 104 + (i % 2) * 40, ys + 420 + Math.floor(i / 9) * 92, 54, 44, T.grasa, 4);
  ctx.restore(); top(); fs(ctx, null, 7);
}
module.exports = { T, grad, fondo, rayos, halo, aguijon, cuerda, abeja, cara, pielCorte };
