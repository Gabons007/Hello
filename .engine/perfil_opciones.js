'use strict';
// Tres estilos de perfil/portada. node perfil_opciones.js <carpeta salida>
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas'); const fs = require('fs');
const F = '/usr/share/fonts/truetype/google-fonts/'; GlobalFonts.registerFromPath(F + 'Poppins-Bold.ttf', 'Poppins'); GlobalFonts.registerFromPath(F + 'ofl/anton/Anton-Regular.ttf', 'Anton');
const [, , OUTD] = process.argv;
const disc = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); };
// G plana y limpia, con el ojo dentro, sin contornos
function avatar(o) {
  const k = createCanvas(1080, 1080), c = k.getContext('2d');
  const g = c.createRadialGradient(540, 420, 0, 540, 540, 780); g.addColorStop(0, o.bg1); g.addColorStop(1, o.bg2); c.fillStyle = g; c.fillRect(0, 0, 1080, 1080);
  c.translate(540, 540); c.strokeStyle = o.g; c.lineWidth = 104; c.lineCap = 'butt'; c.lineJoin = 'miter';
  c.beginPath(); c.arc(0, 0, 306, -0.78, 0.17, true); c.stroke();
  c.save(); c.beginPath(); c.arc(0, 0, 358, 0, 7); c.clip(); c.fillStyle = o.g; c.fillRect(190, -42, 180, 104); c.restore();
  const r = 150, ir = 112; disc(c, 0, 10, r, o.sc); const q = c.createRadialGradient(18, 0, 20, 18, 0, ir); q.addColorStop(0, o.i1); q.addColorStop(1, o.i2); disc(c, 18, 0, ir, q);
  c.save(); c.globalAlpha = 0.35; c.strokeStyle = o.i1; c.lineWidth = 4; for (let a = 0; a < 6.28; a += 0.26) { c.beginPath(); c.moveTo(18 + Math.cos(a) * 62, Math.sin(a) * 62); c.lineTo(18 + Math.cos(a) * 104, Math.sin(a) * 104); c.stroke(); } c.restore();
  disc(c, 18, 0, 58, '#0b0b0d'); disc(c, -14, -36, 27, '#fff'); return k;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hex = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
// Iris enorme, visto de cerca, que asoma por la derecha
function iris(c, x, y, R, o) {
  const g = c.createRadialGradient(x, y, R * 0.3, x, y, R); g.addColorStop(0, o.i2); g.addColorStop(0.35, o.i1); g.addColorStop(0.8, o.i2); g.addColorStop(1, '#0b0b0d'); disc(c, x, y, R, g);
  c.save(); c.beginPath(); c.arc(x, y, R * 0.97, 0, 7); c.clip(); c.lineCap = 'round';
  for (let i = 0; i < 1500; i++) { const a = rnd() * 6.283, r0 = R * (0.36 + rnd() * 0.3), r1 = r0 + R * (0.08 + rnd() * 0.3), b = a + (rnd() - 0.5) * 0.07;
    c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.quadraticCurveTo(x + Math.cos(b) * (r0 + r1) / 2, y + Math.sin(b) * (r0 + r1) / 2, x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    c.strokeStyle = [hex('#fff3d6', 0.22), hex(o.i1, 0.5), 'rgba(20,6,0,0.3)'][i % 3]; c.lineWidth = 1 + rnd() * 3.4; c.stroke(); }
  const s2 = c.createRadialGradient(x, y, R * 0.7, x, y, R); s2.addColorStop(0, 'rgba(0,0,0,0)'); s2.addColorStop(1, 'rgba(0,0,0,0.75)'); c.fillStyle = s2; c.fillRect(x - R, y - R, 2 * R, 2 * R); c.restore();
  const p = c.createRadialGradient(x, y, R * 0.33, x, y, R * 0.43); p.addColorStop(0, '#08080a'); p.addColorStop(1, 'rgba(8,8,10,0)'); disc(c, x, y, R * 0.43, p); disc(c, x, y, R * 0.34, '#08080a');
  c.save(); c.translate(x - R * 0.3, y - R * 0.33); c.rotate(-0.7); c.beginPath(); c.ellipse(0, 0, R * 0.17, R * 0.1, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,0.94)'; c.fill(); c.restore(); disc(c, x + R * 0.24, y + R * 0.3, R * 0.035, 'rgba(255,255,255,0.6)');
}
async function portada(o, a) {
  const W = 1702, H = 630, k = createCanvas(W, H), c = k.getContext('2d'); c.fillStyle = o.fondo; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(1325, 315, 250, 1325, 315, 620); g.addColorStop(0, hex(a.i2, o.brillo)); g.addColorStop(1, hex(a.i2, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  iris(c, 1325, 315, 365, a);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; let y = 150;
  const T = [['GABONSRD', 32, o.c2, 'Poppins', 0], ['EL MUNDO ES', 108, o.c1, 'Anton', 132], ['MÁS RARO DE', 108, o.c1, 'Anton', 124], ['LO QUE CREES', 108, o.c2, 'Anton', 124]];
  for (const [t, s, col, fo, dy] of T) { y += dy; c.font = `${fo === 'Poppins' ? '700 ' : ''}${s}px ${fo}`; c.fillStyle = col; c.fillText(t, 318, y); }
  return k;
}
(async () => {
  const O = {
    A: { a: { bg1: '#26221e', bg2: '#0c0b0a', g: '#ffffff', sc: '#fff3df', i1: '#ffc24a', i2: '#e06a00' },
      p: { fondo: '#0f0d0c', c1: '#fff', c2: '#ff9d2e', brillo: 0.4 } },
    B: { a: { bg1: '#0f6f78', bg2: '#04343c', g: '#fff4e2', sc: '#ffffff', i1: '#ff9b7a', i2: '#e5422b' },
      p: { fondo: '#06424c', c1: '#fff4e2', c2: '#ff8f70', brillo: 0.3 } },
    C: { a: { bg1: '#fffaf0', bg2: '#f1e6d2', g: '#15130f', sc: '#ffffff', i1: '#ff7a5c', i2: '#d1261a' },
      p: { fondo: '#f4ead8', c1: '#15130f', c2: '#d1261a', brillo: 0.22 } },
  };
  const S = createCanvas(1700, 1560), s = S.getContext('2d'); s.fillStyle = '#d9d9dc'; s.fillRect(0, 0, 1700, 1560); let n = 0;
  for (const l of 'ABC') {
    const a = avatar(O[l].a), p = await portada(O[l].p, O[l].a);
    fs.writeFileSync(`${OUTD}/${l}_foto.png`, a.toBuffer('image/png')); fs.writeFileSync(`${OUTD}/${l}_portada.png`, p.toBuffer('image/png'));
    const y = 30 + n++ * 510; s.fillStyle = '#fff'; s.fillRect(20, y, 1660, 480); s.fillStyle = '#111'; s.font = '700 76px Poppins'; s.textBaseline = 'middle'; s.fillText(l, 42, y + 60);
    s.save(); s.beginPath(); s.arc(240, y + 210, 150, 0, 7); s.clip(); s.drawImage(a, 90, y + 60, 300, 300); s.restore();
    s.save(); s.beginPath(); s.arc(240, y + 420, 24, 0, 7); s.clip(); s.drawImage(a, 216, y + 396, 48, 48); s.restore();
    s.drawImage(p, 440, y + 16, 1210, 448);
  }
  { // cabecera de YouTube: 2560x1440; en móvil y PC solo se ve la franja central (1546x423 seguro)
    const k = createCanvas(2560, 1440), c = k.getContext('2d'), a = O.A.a, o = O.A.p; c.fillStyle = o.fondo; c.fillRect(0, 0, 2560, 1440);
    const g = c.createRadialGradient(1760, 720, 300, 1760, 720, 1000); g.addColorStop(0, hex(a.i2, 0.42)); g.addColorStop(1, hex(a.i2, 0)); c.fillStyle = g; c.fillRect(0, 0, 2560, 1440);
    iris(c, 1760, 720, 400, a); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    [['EL MUNDO ES', o.c1, 640], ['MÁS RARO DE', o.c1, 770], ['LO QUE CREES', o.c2, 900]].forEach(([t, f, y]) => { c.font = '116px Anton'; c.fillStyle = f; c.fillText(t, 540, y); });
    fs.writeFileSync(OUTD + '/GabonsRD_cabecera_youtube.png', k.toBuffer('image/png')); }
  fs.writeFileSync(OUTD + '/GabonsRD_opciones.png', S.toBuffer('image/png'));
})();
