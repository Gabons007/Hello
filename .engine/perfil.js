'use strict';
// Foto de perfil y portada de Facebook de GabonsRD. node .engine/perfil.js <carpeta>
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas'); const fs = require('fs');
for (const f of ['/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', '/usr/share/fonts/truetype/google-fonts/ofl/poppins/Poppins-Bold.ttf']) if (fs.existsSync(f)) GlobalFonts.registerFromPath(f, 'Poppins');
const P = require('./props.js'), B = require('./props_abeja.js');
const OUT = '#1c1030', AM = '#ffd84d'; const out = process.argv[2];
const disc = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); };
function fondo(c, W, H, cx, cy, R) {
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, '#8b4df0'); g.addColorStop(0.55, '#5a25b8'); g.addColorStop(1, '#2a1160');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(cx, cy); c.fillStyle = 'rgba(255,255,255,0.055)';
  for (let i = 0; i < 16; i++) { c.rotate(Math.PI / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(R * 1.6, -R * 0.15); c.lineTo(R * 1.6, R * 0.15); c.fill(); } c.restore();
}
function ojo(c, x, y, r, dx, dy) {
  disc(c, x, y, r * 1.1, OUT); disc(c, x, y, r, '#fff');
  const ix = x + dx * r, iy = y + dy * r, ir = r * 0.66;
  const g = c.createRadialGradient(ix, iy, ir * 0.2, ix, iy, ir); g.addColorStop(0, '#5ff0dc'); g.addColorStop(0.75, '#14a8a0'); g.addColorStop(1, '#0a6d78');
  disc(c, ix, iy, ir * 1.06, OUT); disc(c, ix, iy, ir, g); disc(c, ix, iy, ir * 0.56, OUT);
  disc(c, ix - ir * 0.3, iy - ir * 0.36, ir * 0.27, '#fff'); disc(c, ix + ir * 0.3, iy + ir * 0.3, ir * 0.12, 'rgba(255,255,255,.85)');
}
// La G de Gabons con un ojo curioso dentro
function marca(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'butt'; c.lineJoin = 'round';
  const g = () => { c.beginPath(); c.arc(0, 0, 300, -0.74, 0.14, true); c.quadraticCurveTo(303, 10, 268, 10); c.lineTo(168, 10); };
  c.shadowColor = 'rgba(10,2,30,.5)'; c.shadowBlur = 40; c.shadowOffsetY = 16;
  g(); c.lineWidth = 172; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke(); c.shadowColor = 'transparent';
  const gr = c.createLinearGradient(0, -360, 0, 360); gr.addColorStop(0, '#ffe784'); gr.addColorStop(0.5, AM); gr.addColorStop(1, '#ffab2e');
  g(); c.lineWidth = 118; c.strokeStyle = gr; c.stroke();
  c.beginPath(); c.arc(0, 0, 334, -2.7, -1.75); c.lineWidth = 16; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke();
  ojo(c, -8, 8, 172, 0.16, -0.1); c.restore();
}
function camaleon(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  // rama
  c.beginPath(); c.moveTo(-330, 128); c.quadraticCurveTo(0, 96, 330, 134); c.strokeStyle = OUT; c.lineWidth = 44; c.stroke(); c.strokeStyle = '#8a5a34'; c.lineWidth = 28; c.stroke();
  const g = c.createLinearGradient(-200, 0, 230, 0); g.addColorStop(0, '#ff7a59'); g.addColorStop(0.35, '#ffd24a'); g.addColorStop(0.65, '#5fdc7a'); g.addColorStop(1, '#22b8b0');
  // cola en espiral
  const cola = () => { c.beginPath(); c.moveTo(-120, 20); c.bezierCurveTo(-210, 30, -290, 90, -286, 170); for (let a = 0; a < 9; a += 0.15) { const r = 74 - a * 7.2; c.lineTo(-212 - Math.cos(a) * r, 172 + Math.sin(a) * r); } };
  cola(); c.strokeStyle = OUT; c.lineWidth = 50; c.stroke(); cola(); c.strokeStyle = g; c.lineWidth = 31; c.stroke();
  const pata = (px, k) => { const t = () => { c.beginPath(); c.moveTo(px, 50); c.lineTo(px + 34 * k, 88); c.lineTo(px + 8 * k, 118); }; t(); c.strokeStyle = OUT; c.lineWidth = 44; c.stroke(); t(); c.strokeStyle = g; c.lineWidth = 26; c.stroke(); };
  pata(-66, -1); pata(84, 1);
  // cuerpo y cabeza
  c.beginPath(); c.moveTo(-150, 40); c.bezierCurveTo(-130, -70, 10, -130, 110, -78); c.lineTo(128, -150); c.quadraticCurveTo(214, -128, 262, -42); c.quadraticCurveTo(284, -4, 232, 12); c.quadraticCurveTo(170, 32, 132, 30); c.bezierCurveTo(70, 88, -90, 92, -150, 40); c.closePath();
  c.fillStyle = g; c.fill(); c.strokeStyle = OUT; c.lineWidth = 12; c.stroke();
  c.save(); c.clip(); c.fillStyle = 'rgba(28,16,48,.2)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(-100 + i * 48, -14, 11, 62, 0.25, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(0, -78, 110, 20, -0.15, 0, 7); c.fill(); c.restore();
  c.beginPath(); c.moveTo(262, -22); c.quadraticCurveTo(216, 2, 178, -14); c.lineWidth = 9; c.strokeStyle = OUT; c.stroke();
  ojo(c, 178, -66, 38, 0.2, -0.1); c.restore();
}
// --- foto de perfil
{ const c0 = createCanvas(1080, 1080), c = c0.getContext('2d'); fondo(c, 1080, 1080, 540, 500, 780); marca(c, 540, 540, 1.0);
  fs.writeFileSync(out + '/GabonsRD_foto_perfil.png', c0.toBuffer('image/png'));
  // comprobación: recorte redondo y tamaños reales
  const t0 = createCanvas(900, 420), t = t0.getContext('2d'); t.fillStyle = '#fff'; t.fillRect(0, 0, 450, 420); t.fillStyle = '#000'; t.fillRect(450, 0, 450, 420);
  for (const [x, y, d] of [[30, 30, 320], [370, 60, 64], [370, 160, 32], [480, 30, 320], [820, 60, 64], [820, 160, 32]]) { t.save(); t.beginPath(); t.arc(x + d / 2, y + d / 2, d / 2, 0, 7); t.clip(); t.drawImage(c0, x, y, d, d); t.restore(); }
  fs.writeFileSync('/tmp/t_perfil.png', t0.toBuffer('image/png')); }
// --- portada de Facebook (en el móvil se recortan los lados: el texto va centrado)
{ const W = 1702, H = 630, c0 = createCanvas(W, H), c = c0.getContext('2d'); fondo(c, W, H, W / 2, 290, 1000);
  camaleon(c, 226, 235, 0.68); c.save(); c.translate(1545, 290); c.scale(-1, 1); B.abeja(c, { x: 0, y: 0, s: 1.12, rot: -0.1, t: 1 }); c.restore();
  P.labelChip(c, 'GABONSRD', W / 2, 92, { size: 38, bg: 'rgba(109,51,214,0.97)', border: 'rgba(205,180,255,0.9)' });
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = '700 138px Poppins';
  ['DATOS', 'CURIOSOS'].forEach((l, i) => { const y = 214 + i * 140; c.lineWidth = 36; c.strokeStyle = OUT; c.strokeText(l, W / 2, y); c.fillStyle = i ? AM : '#fff'; c.fillText(l, W / 2, y); });
  P.labelChip(c, 'UN VÍDEO NUEVO CADA DÍA', W / 2, 486, { size: 40, bg: 'rgba(255,216,77,0.97)', fg: OUT });
  fs.writeFileSync(out + '/GabonsRD_portada_facebook.png', c0.toBuffer('image/png')); }
