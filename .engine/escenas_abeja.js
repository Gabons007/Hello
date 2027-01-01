'use strict';
// "Por qué se muere la abeja cuando te pica". Planos propios; espacio 720x1280.
const A = require('./art.js'), P = require('./props.js'), B = require('./props_abeja.js');
const { rr, fs, ell, OUT } = A, { T } = B;
const W = 720, H = 1280;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v) => { v = cl(v); return v * v * (3 - 2 * v); };
const pop = (v) => { v = cl(v); return 1 + 2.2 * Math.pow(v - 1, 3) + 1.2 * Math.pow(v - 1, 2); };
function cam(ctx, x, y, z, sh, t) { ctx.translate(W / 2 + (sh || 0) * Math.sin(t * 71), 640 + (sh || 0) * Math.cos(t * 59)); ctx.scale(z, z); ctx.translate(-x, -y); }
function tit(ctx, ls, y, size, col, k) {
  ctx.save(); ctx.translate(360, y); if (k != null) { const e = Math.max(0.01, pop(k)); ctx.scale(e, e); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `700 ${size}px Poppins`;
  ls.forEach((l, i) => { const yy = i * size * 1.06; ctx.lineWidth = size * 0.28; ctx.strokeStyle = OUT; ctx.strokeText(l, 0, yy); ctx.fillStyle = (Array.isArray(col) ? col[i] : col) || '#fff'; ctx.fillText(l, 0, yy); });
  ctx.restore();
}
const FX = 270, FY = 650, FS = 5.7, NX = FX + 22, NY = FY + 11 * FS; // cara y nariz

function p1(ctx, t, lt) { // la abeja ya está clavada en la nariz
  ctx.save(); const hit = lt > 0.85 ? Math.exp(-(lt - 0.85) * 7) : 0;
  cam(ctx, 360 + 6 * ease(lt / 1.5), 640 + 20 * ease(lt / 1.5), 1 + 0.06 * ease(lt / 1.5) + 0.1 * hit, 14 * hit, t);
  B.fondo(ctx, W, H, 'tarde'); B.rayos(ctx, 300, 690, t);
  B.cara(ctx, FX, FY, FS, { px: 0.75, py: 0.6, sudor: 3, t, hin: 0.12 + 0.3 * ease((lt - 0.85) * 5) });
  const d = lt < 0.85 ? 30 - 30 * ease(lt / 0.85 * 1.5 - 0.5) : 0;
  B.abeja(ctx, { x: NX + 42 + d + Math.sin(t * 40) * 2, y: NY, s: 1.38, rot: -0.12, t, sting: true, cara: 'calm', mira: -3 });
  ctx.restore(); tit(ctx, ['SE ARRANCA', 'LAS TRIPAS'], 212, 84, ['#ffffff', '#ffd84d']);
}
function p2(ctx, t, lt) { // tira y se desgarra
  const k = ease(lt / 1.15), sh = lt > 1.1 && lt < 1.5 ? 14 : 3 * k;
  ctx.save(); cam(ctx, 400, 680, 1.12 - 0.16 * k, sh, t); B.fondo(ctx, W, H, 'rojo'); B.rayos(ctx, NX, NY, t * 2, 'rgba(255,200,120,0.16)');
  B.cara(ctx, FX, FY, FS, { px: 0.9, py: 0.5, sudor: 4, t, hin: 0.5, mood: 'fear' });
  const bx = NX + 50 + 125 * k + Math.sin(t * 50) * 3, by = NY - 26 * k;
  B.cuerda(ctx, NX + 46, NY, bx + 8, by, 20 - 16 * k, 15 - 3 * k, t);
  B.aguijon(ctx, NX + 4, NY, 0.36, Math.PI / 2, { n: 5 });
  B.abeja(ctx, { x: bx, y: by, s: 1.2, rot: -0.2, t, roto: true, cara: 'susto', mira: -3 });
  ctx.restore();
}
function p3(ctx, t, lt) { // muere
  ctx.save(); cam(ctx, 360, 620, 1.05 + lt * 0.16, lt > 0.3 && lt < 0.5 ? 12 : 0, t); B.fondo(ctx, W, H, 'noche'); B.halo(ctx, 360, 640, 520, 'rgba(255,214,130,0.5)');
  ctx.fillStyle = '#2a1546'; ctx.fillRect(-300, 800, 1400, 900); ell(ctx, 360, 815, 270, 34, 'rgba(255,214,130,0.3)', 0);
  const f = cl(lt / 0.34), y = 250 + 500 * f * f;
  B.abeja(ctx, { x: 150 + 20 * f, y: y, s: 2.05, rot: 0, t, roto: true, cara: 'muerta', muerta: 1 });
  ctx.restore(); tit(ctx, ['MUERTA'], 250, 104, '#ff6a5a', (lt - 0.34) / 0.2);
}
function p4(ctx, t, lt) { // ¿por qué?
  ctx.save(); cam(ctx, 360, 640, 1.25 - 0.14 * ease(lt / 0.5), 0, t); B.fondo(ctx, W, H, 'tarde'); B.rayos(ctx, 360, 640, t * 3, 'rgba(255,255,255,0.12)');
  B.cara(ctx, 360, 690, 5.6, { px: 0, py: -0.7, t, hin: 0.5, mood: 'shock' }); ctx.restore(); tit(ctx, ['¿POR QUÉ?'], 270, 118, '#ffd84d', lt / 0.18);
}
function p5(ctx, t, lt) { // macro del aguijón, salen los ganchos
  ctx.save(); cam(ctx, 360, 600, 1 + 0.14 * lt, 0, t); B.fondo(ctx, W, H, 'noche'); B.halo(ctx, 360, 560, 560, 'rgba(255,170,90,0.5)');
  B.aguijon(ctx, 360, 880, 4.6, Math.sin(t * 2) * 0.05, { n: cl((lt - 0.55) * 6, 0, 5) }); ctx.restore();
  if (lt > 0.95) tit(ctx, ['GANCHOS'], 236, 92, '#ff8a6a', (lt - 0.95) / 0.2);
}
function arpon(ctx, x, y, s, r) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s);
  ctx.beginPath(); rr(ctx, -9, -470, 18, 400, 8); fs(ctx, '#a8703f', 5); ctx.beginPath(); rr(ctx, -14, -116, 28, 30, 6); fs(ctx, '#e6d1a4', 5);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(22, -44); ctx.lineTo(54, -78); ctx.lineTo(16, -70); ctx.lineTo(10, -96); ctx.lineTo(-10, -96); ctx.lineTo(-16, -70); ctx.lineTo(-54, -78); ctx.lineTo(-22, -44); ctx.closePath(); fs(ctx, '#c6d2dd', 6); ctx.restore();
}
function p6(ctx, t, lt) { // como un arpón
  ctx.save(); cam(ctx, 360, 620, 1.1 - 0.08 * lt, lt > 0.22 && lt < 0.36 ? 14 : 0, t); ctx.fillStyle = B.grad(ctx, 0, H, [[0, '#0d2f4e'], [1, '#1c8aa0']]); ctx.fillRect(-300, -300, 1400, 2000); B.halo(ctx, 360, 560, 540, 'rgba(160,240,255,0.35)');
  const f = ease(lt / 0.24); arpon(ctx, 520, 130 + 760 * f, 1.25, 0.05); B.aguijon(ctx, 210, 890, 4.3, -0.05, { n: 5 }); ctx.restore();
  tit(ctx, ['COMO UN ARPÓN'], 226, 72, '#ffffff', lt / 0.2);
}
function p7(ctx, t, lt) { // se clava / no sale
  const d = ease(lt / 0.32), tir = lt > 1.25 ? Math.max(0, Math.sin((lt - 1.25) * 8.5)) : 0, ys = 610;
  ctx.save(); cam(ctx, 360, 620, 1.02 + 0.1 * ease(lt / 2), lt > 0.28 && lt < 0.46 ? 14 : tir * 5, t); B.fondo(ctx, W, H, 'tarde');
  const tip = 400 + 440 * d - tir * 34; B.pielCorte(ctx, W, H, ys, d > 0.6 ? 26 - tir * 74 : 0, 360); if (d > 0.5) B.halo(ctx, 360, tip - 90, 230, 'rgba(255,80,60,0.5)');
  B.aguijon(ctx, 360, tip, 2.5, 0, { n: 5, gancho: tir > 0.2 ? '#ffe14d' : '#ff6a4d' });
  B.abeja(ctx, { x: 360, y: tip - 292, s: 1.28, rot: -Math.PI / 2 + 0.0 + tir * 0.07, t, cara: lt > 1.25 ? 'susto' : 'calm' });
  ctx.restore(); if (lt > 1.3) P.labelChip(ctx, 'ATASCADO', 560, 520, { size: 36, bg: '#d4493f' });
}
function brazo(ctx, y) {
  ctx.beginPath(); rr(ctx, -260, y, 860, 190, 80); fs(ctx, A.C.skin[1], 8);
  for (let i = 0; i < 4; i++) { ctx.beginPath(); rr(ctx, 540, y + 6 + i * 44, 170 - Math.abs(i - 1.4) * 22, 46, 22); fs(ctx, A.C.skin[1], 7); }
  ctx.beginPath(); rr(ctx, 500, y + 12, 80, 166, 34); ctx.fillStyle = A.C.skin[1]; ctx.fill();
  ctx.beginPath(); rr(ctx, -300, y - 16, 270, 222, 34); fs(ctx, '#2f8f9d', 8);
}
function p8(ctx, t, lt) { // se va volando, estira
  const k = ease(lt / 1.7); ctx.save(); cam(ctx, 360 + 10 * k, 640 - 40 * k, 1.24 - 0.2 * k, 2 + 3 * k, t); B.fondo(ctx, W, H, 'tarde'); B.rayos(ctx, 300, 780, t); brazo(ctx, 770);
  B.halo(ctx, 300, 772, 150, 'rgba(255,60,50,0.6)'); const bx = 312 + 90 * k, by = 660 - 190 * k;
  B.cuerda(ctx, 300, 722, bx, by, 0, 18 - 7 * k, t); B.aguijon(ctx, 300, 800, 0.72, 0, { n: 5 });
  B.abeja(ctx, { x: bx - 2, y: by, s: 1.5, rot: -0.85 + 0.1 * Math.sin(t * 9), t, cara: 'susto', roto: k > 0.5 }); ctx.restore();
}
function p9(ctx, t, lt) { // se rompe y lo deja ahí
  const s0 = 0.5, k = ease((lt - s0) / 1.1); ctx.save(); cam(ctx, 340, 660 + 60 * k, 1.12 + 0.5 * k, lt > s0 && lt < s0 + 0.25 ? 20 : 2, t); B.fondo(ctx, W, H, 'rojo'); B.rayos(ctx, 300, 760, t * 2, 'rgba(255,220,150,0.16)'); brazo(ctx, 770);
  if (lt < s0) { B.cuerda(ctx, 300, 700, 402, 452, 0, 9, t); B.aguijon(ctx, 300, 800, 0.72, 0, { n: 5 }); B.abeja(ctx, { x: 400, y: 452, s: 1.5, rot: -0.85, t, cara: 'susto', roto: true }); } else {
    B.aguijon(ctx, 300, 800, 0.95, Math.sin(t * 24) * 0.12 * Math.exp(-(lt - s0) * 3), { n: 5, saco: true, t });
    const q = lt - s0; B.abeja(ctx, { x: 400 + q * 420, y: 440 - q * 420, s: 1.5, rot: -0.85 + q * 2, t, cara: 'susto', roto: true });
    for (let i = 0; i < 9; i++) { const a = i * 0.7 - 2.6, r = q * 420; if (q < 0.6) ell(ctx, 340 + Math.cos(a) * r, 580 + Math.sin(a) * r + q * q * 500, 9 * (1 - q), 9 * (1 - q), T.tripa, 3); }
  }
  ctx.restore(); if (lt > s0 && lt < s0 + 0.09) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(0, 0, W, H); }
}
function superf(ctx, y) { ctx.beginPath(); ctx.ellipse(360, y + 620, 900, 620, 0, 0, 7); fs(ctx, A.C.skin[1], 9); ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = 30 + i * 112; if (Math.abs(x - 360) < 70) continue; ctx.beginPath(); ctx.moveTo(x, y + 90 + (i % 3) * 50); ctx.quadraticCurveTo(x + 8, y + 50 + (i % 3) * 50, x + 30, y + 42 + (i % 3) * 50); ctx.lineWidth = 6; ctx.strokeStyle = '#5b341f'; ctx.stroke(); } }
function p10(ctx, t, lt) { // solo, pero no se para
  const g = Math.abs(Math.sin(t * 9)); ctx.save(); cam(ctx, 360, 620, 1 + 0.16 * ease(lt / 1.7), lt > 1.0 ? 3 * g : 0, t); B.fondo(ctx, W, H, 'noche'); B.halo(ctx, 360, 520, 480, `rgba(182,236,74,${0.25 + 0.25 * g})`); superf(ctx, 800);
  B.halo(ctx, 360, 815, 200 + 30 * g, 'rgba(255,60,50,0.65)'); B.aguijon(ctx, 360, 850, 2.2, Math.sin(t * 9) * 0.03, { n: 5, saco: true, t }); ctx.restore();
  if (lt > 0.85) tit(ctx, ['NO SE PARA'], 226, 88, '#b6ec4a', (lt - 0.85) / 0.2);
}
function p11(ctx, t, lt) { // macro del saco
  ctx.save(); cam(ctx, 360, 540, 1.0 + 0.1 * lt, 0, t); B.fondo(ctx, W, H, 'verde'); B.rayos(ctx, 360, 520, t, 'rgba(182,236,74,0.12)'); B.aguijon(ctx, 360, 1150, 3.6, 0, { n: 5, saco: true, t }); ctx.restore();
  if (lt > 0.95) P.labelChip(ctx, 'SACO DE VENENO', 360, 200, { size: 42, bg: '#4f8f2c' });
}
function p12(ctx, t, lt) { // bombea bajo la piel
  const ys = 590, tip = 840, g = 0.5 + 0.5 * Math.sin(t * 9); ctx.save(); cam(ctx, 360, 640, 1.16 - 0.1 * ease(lt / 1.6), 2 * g, t); B.fondo(ctx, W, H, 'verde'); B.pielCorte(ctx, W, H, ys, 26, 360);
  const r = 60 + 150 * cl(lt / 1.6) + 12 * g; ctx.globalAlpha = 0.85; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; ell(ctx, 360 + Math.cos(a) * r * 0.55, tip + 20 + Math.sin(a) * r * 0.36, r * 0.5, r * 0.4, T.venenoOsc, 0); } ell(ctx, 360, tip + 20, r * 0.85, r * 0.6, T.veneno, 0); ctx.globalAlpha = 1;
  B.aguijon(ctx, 360, tip, 2.3, 0, { n: 5, saco: true, t });
  for (let i = 0; i < 5; i++) { const p = (t * 1.5 + i / 5) % 1; ell(ctx, 360, tip - 250 + p * 250, 9, 12, T.veneno, 3); } ctx.restore();
}
function p13(ctx, t, lt) { // la abeja se fue
  const k = ease(lt / 1.3); ctx.save(); cam(ctx, 360, 640, 1 + 0.05 * lt, 0, t); B.fondo(ctx, W, H, 'tarde'); B.halo(ctx, 540, 400, 420, 'rgba(255,220,140,0.6)'); ell(ctx, 540, 400, 92, 92, '#ffe08a', 0);
  for (const [x, w, h, c] of [[120, 620, 250, '#4a2361'], [600, 640, 190, '#381a50']]) P.mountain(ctx, x, 900, w, h, c); ctx.fillStyle = '#281340'; ctx.fillRect(-100, 898, 920, 800);
  ctx.setLineDash([16, 18]); ctx.beginPath(); ctx.moveTo(60, 860); ctx.quadraticCurveTo(200, 560, 150 + 300 * k, 660 - 230 * k); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.stroke(); ctx.setLineDash([]);
  B.abeja(ctx, { x: 150 + 300 * k, y: 660 - 230 * k, s: 1.7 - 1.0 * k, rot: -0.5, t, roto: true, cara: 'susto' }); ctx.restore();
}
function p14(ctx, t, lt) { // y te sigue picando
  const g = Math.abs(Math.sin(t * 9)); ctx.save(); cam(ctx, 360, 690, 1.12 + 0.18 * ease(lt / 1.4) + 0.02 * g, 4 * g, t); B.fondo(ctx, W, H, 'rojo'); B.rayos(ctx, 360, 720, t * 2, 'rgba(182,236,74,0.14)');
  B.cara(ctx, 360, 690, 5.2, { px: 0, py: 0.85, sudor: 4, t, hin: 0.55 + 0.45 * ease(lt / 1.2) + 0.05 * g }); B.aguijon(ctx, 352, 748, 0.74, 0.5, { n: 5, saco: true, t }); ctx.restore();
  tit(ctx, ['¡TE SIGUE', 'PICANDO!'], 206, 84, ['#ffffff', '#b6ec4a'], lt / 0.2);
}
function p15(ctx, t, lt) { // manotazos; vuelve a la nariz para cerrar el bucle
  ctx.save(); cam(ctx, 360, 640, 1.04 + 0.05 * lt, 4, t); B.fondo(ctx, W, H, 'tarde'); B.rayos(ctx, 300, 690, t);
  const m = Math.sin(t * 13); for (const g of [-1, 1]) { ctx.save(); ctx.translate(360 + g * 235, 1010); ctx.rotate(g * (0.02 + 0.16 * (1 + m * g))); ctx.beginPath(); rr(ctx, -38, -390, 76, 420, 36); fs(ctx, '#2f8f9d', 7); for (let i = 0; i < 4; i++) { ctx.beginPath(); rr(ctx, -52 + i * 27, -520, 27, 90, 13); fs(ctx, A.C.skin[1], 5.5); } ctx.beginPath(); rr(ctx, -56, -462, 112, 92, 34); fs(ctx, A.C.skin[1], 6); ctx.restore(); }
  B.cara(ctx, 360, FY + 30, 4.7, { px: m * 0.9, py: -0.2, sudor: 4, t });
  for (let i = 0; i < 3; i++) { const a = t * 3.2 + i * 2.1, bx = 360 + Math.cos(a) * 270, by = 430 + Math.sin(a * 1.3) * 90; B.abeja(ctx, { x: bx, y: by, s: 0.62, flip: Math.sin(a) > 0, t: t + i, sting: true, rot: 0 }); }
  ctx.restore(); tit(ctx, ['MÁNDASELO'], 222, 92, '#ffd84d', lt / 0.2); if (lt > 1.0) P.labelChip(ctx, 'SÍGUEME: UN DATO CADA DÍA', 360, 1120, { size: 32, bg: 'rgba(255,216,77,0.97)', fg: '#1c1030' });
}
const C = [[0, p1], [1.55, p2], [3.36, p3], [4.25, p4], [4.92, p5], [6.62, p6], [7.62, p7], [9.9, p8], [11.66, p9], [13.7, p10], [15.45, p11], [17.42, p12], [19.13, p13], [20.52, p14], [22.02, p15]];
const SHOTS = C.map(([a, f], i) => ({ a, b: i + 1 < C.length ? C[i + 1][0] : 99, f, corte: true }));
module.exports = { SHOTS, W, H, G: 794 };
