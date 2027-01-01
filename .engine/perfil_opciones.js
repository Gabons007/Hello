'use strict';
// Tres estilos de perfil/portada. node perfil_opciones.js <carpeta fotogramas 3D> <carpeta salida>
const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas'); const fs = require('fs');
const F = '/usr/share/fonts/truetype/google-fonts/'; GlobalFonts.registerFromPath(F + 'Poppins-Bold.ttf', 'Poppins'); GlobalFonts.registerFromPath(F + 'ofl/anton/Anton-Regular.ttf', 'Anton');
const [, , IN, OUTD] = process.argv;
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
async function portada(o) {
  const W = 1702, H = 630, k = createCanvas(W, H), c = k.getContext('2d'), im = await loadImage(IN + '/' + o.foto);
  c.fillStyle = o.fondo; c.fillRect(0, 0, W, H);
  const w = o.w, h = w * 1920 / 1080; const cap = createCanvas(W, H), d = cap.getContext('2d'); d.drawImage(im, o.x, o.y, w, h);
  // se funde con el fondo por los dos lados
  d.globalCompositeOperation = 'destination-in'; const m = d.createLinearGradient(o.x, 0, o.x + w, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(o.f1, '#000'); m.addColorStop(o.f2 || 1, '#000'); if (o.f2) m.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = m; d.fillRect(0, 0, W, H);
  c.drawImage(cap, 0, 0);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; let y = o.ty;
  for (const [t, s, col, fo, dy] of o.txt) { y += dy; c.font = `${fo === 'Poppins' ? '700 ' : ''}${s}px ${fo}`; c.fillStyle = col; c.fillText(t, o.tx, y); }
  return k;
}
(async () => {
  const O = {
    A: { a: { bg1: '#26221e', bg2: '#0c0b0a', g: '#ffffff', sc: '#fff3df', i1: '#ffc24a', i2: '#e06a00' },
      p: { foto: '0000.jpg', fondo: '#0f0d0c', x: 862, y: -560, w: 902, f1: 0.34, tx: 318, ty: 130, txt: [['GABONSRD', 30, '#ff9d2e', 'Poppins', 0], ['LA NATURALEZA', 104, '#fff', 'Anton', 128], ['ES MÁS RARA DE', 104, '#fff', 'Anton', 120], ['LO QUE CREES', 104, '#ff9d2e', 'Anton', 120]] } },
    B: { a: { bg1: '#0f6f78', bg2: '#04343c', g: '#fff4e2', sc: '#ffffff', i1: '#ff9b7a', i2: '#e5422b' },
      p: { foto: '0217.jpg', fondo: '#06424c', x: 850, y: -330, w: 760, f1: 0.3, f2: 0.72, tx: 318, ty: 150, txt: [['GabonsRD', 34, '#ff8f70', 'Poppins', 0], ['¿Y eso', 118, '#fff4e2', 'Poppins', 130], ['por qué?', 118, '#fff4e2', 'Poppins', 122], ['Un dato curioso cada día', 36, '#bfe4e4', 'Poppins', 78]] } },
    C: { a: { bg1: '#fffaf0', bg2: '#f1e6d2', g: '#15130f', sc: '#ffffff', i1: '#ff7a5c', i2: '#d1261a' },
      p: { foto: '0682.jpg', fondo: '#f4ead8', x: 850, y: -400, w: 852, f1: 0.3, tx: 318, ty: 150, txt: [['GABONSRD', 32, '#d1261a', 'Poppins', 0], ['Datos', 128, '#15130f', 'Poppins', 138], ['curiosos', 128, '#15130f', 'Poppins', 126], ['Explicados fácil. Uno cada día.', 34, '#5b5347', 'Poppins', 72]] } },
  };
  const S = createCanvas(1700, 1560), s = S.getContext('2d'); s.fillStyle = '#d9d9dc'; s.fillRect(0, 0, 1700, 1560); let n = 0;
  for (const l of 'ABC') {
    const a = avatar(O[l].a), p = await portada(O[l].p);
    fs.writeFileSync(`${OUTD}/${l}_foto.png`, a.toBuffer('image/png')); fs.writeFileSync(`${OUTD}/${l}_portada.png`, p.toBuffer('image/png'));
    const y = 30 + n++ * 510; s.fillStyle = '#fff'; s.fillRect(20, y, 1660, 480); s.fillStyle = '#111'; s.font = '700 76px Poppins'; s.textBaseline = 'middle'; s.fillText(l, 42, y + 60);
    s.save(); s.beginPath(); s.arc(240, y + 210, 150, 0, 7); s.clip(); s.drawImage(a, 90, y + 60, 300, 300); s.restore();
    s.save(); s.beginPath(); s.arc(240, y + 420, 24, 0, 7); s.clip(); s.drawImage(a, 216, y + 396, 48, 48); s.restore();
    s.drawImage(p, 440, y + 16, 1210, 448);
  }
  fs.writeFileSync(OUTD + '/GabonsRD_opciones.png', S.toBuffer('image/png'));
})();
