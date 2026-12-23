'use strict';
const { C, rr, fs, ell, OUT } = require('./art.js');

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

// ---------- skies ----------
const SKY = {
  day:   [[0, '#7fc9e6'], [0.55, '#aadff0'], [1, '#dcf1f5']],
  warm:  [[0, '#5fa8d6'], [0.5, '#9fd2e8'], [1, '#f6dfb6']],
  storm: [[0, '#3b4668'], [0.55, '#5a6383'], [1, '#8f8ea0']],
  dusk:  [[0, '#2b2050'], [0.5, '#5b3a6e'], [1, '#c9718a']],
  deep:  [[0, '#1b1440'], [0.6, '#2d2158'], [1, '#48306e']],
  paper: [[0, '#2a2050'], [1, '#160f30']],
};

function sky(ctx, W, H, kind) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, SKY[kind] || SKY.day);
  ctx.fillRect(0, 0, W, H);
}

function sun(ctx, x, y, r, col) {
  const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3);
  g.addColorStop(0, (col || '#ffe9a8') + 'cc');
  g.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 7); ctx.fill();
  ell(ctx, x, y, r, r, col || '#ffe9a8', 0);
}

function cloud(ctx, x, y, s, col) {
  ctx.fillStyle = col || 'rgba(255,255,255,0.72)';
  ctx.beginPath();
  ctx.ellipse(x, y, 46 * s, 22 * s, 0, 0, 7);
  ctx.ellipse(x - 36 * s, y + 7 * s, 30 * s, 16 * s, 0, 0, 7);
  ctx.ellipse(x + 38 * s, y + 8 * s, 27 * s, 14 * s, 0, 0, 7);
  ctx.fill();
}

// ---------- sea ----------
// draws a sea body whose top edge is at `top`, down to `bottom`
function sea(ctx, W, top, bottom, t, opt = {}) {
  const amp = opt.amp == null ? 7 : opt.amp;
  const deep = opt.deep || C.seaDeep, light = opt.light || C.seaLight;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, bottom);
  ctx.lineTo(0, top);
  for (let x = 0; x <= W; x += 8) {
    ctx.lineTo(x, top + Math.sin(x / 70 + t * 1.6) * amp + Math.sin(x / 31 - t * 2.3) * amp * 0.45);
  }
  ctx.lineTo(W, bottom); ctx.closePath();
  ctx.fillStyle = grad(ctx, 0, top, 0, bottom, [[0, light], [1, deep]]);
  ctx.fill();
  ctx.lineWidth = 4.5; ctx.strokeStyle = OUT; ctx.stroke();
  // foam streaks
  ctx.clip();
  ctx.strokeStyle = 'rgba(223,243,247,0.5)'; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const yy = top + 26 + i * (bottom - top) / 8;
    const ph = t * (30 + i * 9) + i * 120;
    ctx.lineWidth = 3 + i * 0.5;
    ctx.beginPath();
    for (let x = -100; x <= W + 100; x += 10) {
      const on = Math.sin((x + ph) / 90 + i) > 0.45;
      if (on) { ctx.moveTo(x, yy + Math.sin(x / 40 + t) * 3); ctx.lineTo(x + 16, yy + Math.sin(x / 40 + t) * 3); }
    }
    ctx.stroke();
  }
  ctx.restore();
}

// big curling wave wall, baseY = where it meets ground, h = height
function waveWall(ctx, W, baseY, h, t, opt = {}) {
  const top = baseY - h;
  const X = (f) => -80 + f * (W + 160);
  ctx.save();
  // main body
  ctx.beginPath();
  ctx.moveTo(X(0), baseY + 90);
  ctx.lineTo(X(0), baseY - h * 0.34);
  ctx.quadraticCurveTo(X(0.18), top + h * 0.10, X(0.44), top + h * 0.02);
  ctx.quadraticCurveTo(X(0.68), top - h * 0.05, X(0.84), top + h * 0.24);
  ctx.quadraticCurveTo(X(0.94), top + h * 0.42, X(1), top + h * 0.46);
  ctx.lineTo(X(1), baseY + 90);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, 0, top, 0, baseY, [[0, '#3aa3bd'], [0.42, '#17708a'], [1, '#0a4257']]);
  ctx.fill();
  ctx.lineWidth = 5.5; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.stroke();
  // hollow / barrel
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(X(0.56), top + h * 0.26, h * 0.20, h * 0.13, -0.3, 0, 7);
  ctx.fillStyle = 'rgba(8,52,72,0.55)'; ctx.fill();
  ctx.restore();
  // curling lip
  ctx.beginPath();
  ctx.moveTo(X(0.40), top + h * 0.03);
  ctx.quadraticCurveTo(X(0.66), top - h * 0.07, X(0.82), top + h * 0.16);
  ctx.quadraticCurveTo(X(0.72), top + h * 0.06, X(0.58), top + h * 0.17);
  ctx.quadraticCurveTo(X(0.48), top + h * 0.12, X(0.40), top + h * 0.03);
  ctx.closePath();
  fs(ctx, C.foam, 4.5);
  // foam crest along the top edge
  ctx.beginPath();
  ctx.moveTo(X(0), baseY - h * 0.34);
  ctx.quadraticCurveTo(X(0.18), top + h * 0.10, X(0.44), top + h * 0.02);
  ctx.quadraticCurveTo(X(0.68), top - h * 0.05, X(0.84), top + h * 0.24);
  ctx.lineWidth = 17; ctx.strokeStyle = C.foam; ctx.lineCap = 'round'; ctx.stroke();
  ctx.lineWidth = 4.5; ctx.strokeStyle = OUT; ctx.stroke();
  // foam blobs riding the face
  for (let i = 0; i < 16; i++) {
    const f = ((i * 0.0813 + t * 0.07) % 1);
    const px = X(f);
    const py = top + h * (0.16 + 0.42 * ((i * 37 % 19) / 19)) + Math.sin(i * 1.7 + t * 2) * 10;
    ell(ctx, px, py, 13 + (i % 3) * 8, 9 + (i % 3) * 5, 'rgba(223,243,247,0.8)', 0);
  }
  ctx.restore();
}

// ---------- land ----------
function ground(ctx, W, H, y, col, col2) {
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(W, y); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  ctx.fillStyle = grad(ctx, 0, y, 0, H, [[0, col || C.sand], [1, col2 || C.sandDark]]);
  ctx.fill();
  ctx.lineWidth = 4.5; ctx.strokeStyle = OUT;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
}

function wetSeabed(ctx, W, y, H, t) {
  ctx.fillStyle = grad(ctx, 0, y, 0, H, [[0, '#b8a97e'], [1, '#8d8463']]);
  ctx.fillRect(0, y, W, H - y);
  ctx.lineWidth = 4.5; ctx.strokeStyle = OUT;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  // ripple marks
  ctx.strokeStyle = 'rgba(28,16,48,0.16)'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const yy = y + 18 + i * 26;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 10) ctx.lineTo(x, yy + Math.sin(x / 55 + i) * 5);
    ctx.stroke();
  }
  // wet puddles
  for (let i = 0; i < 5; i++) {
    ell(ctx, 70 + i * 150, y + 40 + (i % 3) * 62, 44 - i * 3, 11, 'rgba(53,167,189,0.5)', 0);
  }
}

function rock(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x - 28 * s, y);
  ctx.lineTo(x - 18 * s, y - 22 * s);
  ctx.lineTo(x + 4 * s, y - 30 * s);
  ctx.lineTo(x + 24 * s, y - 14 * s);
  ctx.lineTo(x + 30 * s, y);
  ctx.closePath();
  fs(ctx, '#7c7a86', 4.5);
}

function fish(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 22, 11, 0, 0, 7); fs(ctx, col || '#8fb6c9', 4);
  ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(34, -11); ctx.lineTo(34, 11); ctx.closePath(); fs(ctx, col || '#8fb6c9', 4);
  ell(ctx, -11, -3, 3.4, 3.4, OUT, 0);
  ctx.restore();
}

function palm(ctx, x, yBase, s, t, dark) {
  const h = 190 * s;
  ctx.save();
  ctx.lineWidth = 7 * s; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
  const bend = Math.sin(t * 1.1 + x) * 7 * s;
  ctx.beginPath();
  ctx.moveTo(x, yBase);
  ctx.quadraticCurveTo(x + 10 * s + bend * 0.4, yBase - h * 0.55, x + 20 * s + bend, yBase - h);
  ctx.lineWidth = 15 * s; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.lineWidth = 8 * s; ctx.strokeStyle = dark ? '#5d4730' : C.trunk; ctx.stroke();
  const tx = x + 20 * s + bend, ty = yBase - h;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.44;
    const ex = tx + Math.cos(a) * 80 * s, ey = ty + Math.sin(a) * 58 * s + 24 * s;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * 52 * s, ty + Math.sin(a) * 50 * s - 16 * s, ex, ey);
    ctx.lineWidth = 17 * s; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.lineWidth = 10 * s; ctx.strokeStyle = dark ? C.palmDark : C.palm; ctx.stroke();
  }
  ell(ctx, tx, ty + 6 * s, 11 * s, 9 * s, dark ? C.palmDark : C.palm, 4 * s);
  ctx.restore();
}

// wooden house: w wide, roof zinc
function woodHouse(ctx, x, yBase, s, opt = {}) {
  const w = 150 * s, h = 110 * s;
  const stilt = opt.stilts ? 26 * s : 0;
  const by = yBase - stilt;
  ctx.save();
  if (opt.ruin) ctx.rotate(0);
  // stilts
  if (stilt) {
    for (const sg of [-1, 1]) {
      ctx.beginPath(); rr(ctx, x + sg * (w / 2 - 14 * s) - 6 * s, by, 12 * s, stilt + 4 * s, 3 * s);
      fs(ctx, C.woodDark, 4 * s);
    }
  }
  // body
  ctx.beginPath(); rr(ctx, x - w / 2, by - h, w, h, 6 * s);
  fs(ctx, opt.col || C.wood, 5 * s);
  // planks
  ctx.strokeStyle = 'rgba(28,16,48,0.22)'; ctx.lineWidth = 3 * s;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 4 * s, by - h + i * h / 5); ctx.lineTo(x + w / 2 - 4 * s, by - h + i * h / 5); ctx.stroke();
  }
  // door
  ctx.beginPath(); rr(ctx, x - 22 * s, by - 62 * s, 44 * s, 62 * s, 5 * s);
  fs(ctx, opt.door || '#6e4a2c', 4.5 * s);
  // window
  ctx.beginPath(); rr(ctx, x + 36 * s, by - 86 * s, 34 * s, 30 * s, 4 * s);
  fs(ctx, opt.win || '#86c3d6', 4.5 * s);
  // roof (zinc)
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 16 * s, by - h);
  ctx.lineTo(x, by - h - 54 * s);
  ctx.lineTo(x + w / 2 + 16 * s, by - h);
  ctx.closePath();
  fs(ctx, opt.roof || '#9aa6ae', 5 * s);
  ctx.strokeStyle = 'rgba(28,16,48,0.25)'; ctx.lineWidth = 2.6 * s;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 16 * s, by - h); ctx.lineTo(x + i * 7 * s, by - h - 48 * s + Math.abs(i) * 8 * s); ctx.stroke();
  }
  ctx.restore();
}

function debris(ctx, x, y, s, t) {
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.translate(x + (i * 37 % 120) - 60, y - (i % 3) * 9);
    ctx.rotate((i * 1.7) % 3);
    ctx.beginPath(); rr(ctx, -22 * s, -5 * s, 44 * s, 10 * s, 3 * s);
    fs(ctx, i % 2 ? C.woodDark : C.wood, 3.5 * s);
    ctx.restore();
  }
}

function boat(ctx, x, y, s, t, opt = {}) {
  ctx.save(); ctx.translate(x, y + (opt.float ? Math.sin(t * 1.6 + x) * 4 : 0));
  if (opt.tilt) ctx.rotate(opt.tilt);
  ctx.beginPath();
  ctx.moveTo(-62 * s, -16 * s);
  ctx.quadraticCurveTo(-56 * s, 20 * s, 0, 22 * s);
  ctx.quadraticCurveTo(56 * s, 20 * s, 62 * s, -16 * s);
  ctx.closePath();
  fs(ctx, opt.col || '#d8674f', 5 * s);
  ctx.beginPath(); rr(ctx, -62 * s, -22 * s, 124 * s, 11 * s, 5 * s); fs(ctx, '#f0e2c4', 4.5 * s);
  ctx.restore();
}

function net(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#e7dcc0'; ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  for (let i = -3; i <= 3; i++) { ctx.moveTo(i * 12 * s, -40 * s); ctx.lineTo(i * 9 * s, 10 * s); }
  for (let j = 0; j < 5; j++) { ctx.moveTo(-40 * s, -40 * s + j * 12 * s); ctx.lineTo(40 * s, -40 * s + j * 12 * s); }
  ctx.stroke();
  ctx.restore();
}

function mountain(ctx, x, yBase, w, h, col) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, yBase);
  ctx.quadraticCurveTo(x - w * 0.2, yBase - h, x, yBase - h);
  ctx.quadraticCurveTo(x + w * 0.25, yBase - h * 0.95, x + w / 2, yBase);
  ctx.closePath();
  fs(ctx, col || '#4e7f72', 0);
}

// ---------- info graphics ----------
function labelChip(ctx, text, x, y, opt = {}) {
  const fsz = opt.size || 34;
  ctx.font = `700 ${fsz}px Poppins`;
  const w = ctx.measureText(text).width + 44;
  const h = fsz + 26;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, h / 2);
  fs(ctx, opt.bg || 'rgba(28,16,48,0.88)', 0);
  ctx.restore();
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, h / 2);
  ctx.lineWidth = 3.5; ctx.strokeStyle = opt.border || 'rgba(255,255,255,0.35)'; ctx.stroke();
  ctx.fillStyle = opt.fg || '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  return w;
}

function bigNumber(ctx, text, x, y, size, col) {
  ctx.font = `700 ${size}px Poppins`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = size * 0.17; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = col || '#ffffff';
  ctx.fillText(text, x, y);
}

function dateCard(ctx, x, y, lines, w) {
  const h = 54 + lines.length * 56;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 26);
  fs(ctx, 'rgba(16,10,34,0.9)', 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    ctx.font = `700 ${ln.size || 44}px Poppins`;
    ctx.fillStyle = ln.col || '#ffffff';
    ctx.fillText(ln.t, x, y - h / 2 + 40 + i * 56);
  });
}

// simplified Hispaniola silhouette, w wide
function hispaniola(ctx, x, y, s, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-210, 4);
  ctx.quadraticCurveTo(-190, -34, -140, -40);
  ctx.quadraticCurveTo(-96, -46, -58, -34);
  ctx.quadraticCurveTo(-10, -52, 44, -46);
  ctx.quadraticCurveTo(104, -56, 150, -30);
  ctx.quadraticCurveTo(196, -40, 214, -16);
  ctx.quadraticCurveTo(206, 16, 164, 22);
  ctx.quadraticCurveTo(120, 44, 70, 34);
  ctx.quadraticCurveTo(14, 54, -40, 40);
  ctx.quadraticCurveTo(-96, 56, -140, 40);
  ctx.quadraticCurveTo(-186, 44, -210, 4);
  ctx.closePath();
  fs(ctx, opt.col || '#49926b', 6);
  // border Haiti/RD
  ctx.beginPath();
  ctx.moveTo(-74, -38); ctx.lineTo(-62, 0); ctx.lineTo(-78, 42);
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(28,16,48,0.45)'; ctx.setLineDash([9, 8]); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function pin(ctx, x, y, s, t, col) {
  const b = Math.sin(t * 4) * 5 * s;
  ctx.save(); ctx.translate(x, y + b);
  ctx.beginPath();
  ctx.arc(0, -34 * s, 20 * s, Math.PI * 0.82, Math.PI * 0.18);
  ctx.lineTo(0, 4 * s);
  ctx.closePath();
  fs(ctx, col || C.red, 5 * s);
  ell(ctx, 0, -34 * s, 8 * s, 8 * s, '#ffffff', 0);
  ctx.restore();
}

function seismograph(ctx, x, y, s, t) {
  const w = 300 * s, h = 190 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, y - h / 2, w, h, 16 * s);
  fs(ctx, '#e9e2d0', 6 * s);
  ctx.beginPath(); rr(ctx, x - w / 2 + 16 * s, y - h / 2 + 16 * s, w - 32 * s, h - 32 * s, 8 * s);
  fs(ctx, '#f7f2e4', 4 * s);
  // trace
  ctx.save();
  ctx.beginPath(); rr(ctx, x - w / 2 + 16 * s, y - h / 2 + 16 * s, w - 32 * s, h - 32 * s, 8 * s); ctx.clip();
  ctx.strokeStyle = C.red; ctx.lineWidth = 3.4 * s; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 140; i++) {
    const px = x - w / 2 + 18 * s + i * (w - 36 * s) / 140;
    const prog = i / 140;
    const spike = prog > 0.3 && prog < 0.72 ? Math.sin(i * 1.9 + t * 6) * 46 * s * Math.sin((prog - 0.3) / 0.42 * Math.PI) : Math.sin(i * 0.8) * 3 * s;
    ctx.lineTo(px, y + spike);
  }
  ctx.stroke();
  ctx.restore();
}

function newspaper(ctx, x, y, s, rot, head, sub) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
  const w = 230 * s, h = 300 * s;
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 8 * s);
  fs(ctx, '#f2ead6', 5.5 * s);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = OUT;
  ctx.font = `700 ${26 * s}px Poppins`;
  ctx.fillText(head || '', 0, -h / 2 + 40 * s);
  ctx.font = `700 ${40 * s}px Poppins`;
  ctx.fillText(sub || '', 0, -h / 2 + 96 * s);
  ctx.strokeStyle = 'rgba(28,16,48,0.35)'; ctx.lineWidth = 3 * s;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 22 * s, -h / 2 + 140 * s + i * 18 * s);
    ctx.lineTo(w / 2 - 22 * s - (i % 3) * 26 * s, -h / 2 + 140 * s + i * 18 * s);
    ctx.stroke();
  }
  ctx.restore();
}

function signPost(ctx, x, yBase, s, text) {
  ctx.beginPath(); rr(ctx, x - 8 * s, yBase - 120 * s, 16 * s, 120 * s, 4 * s);
  fs(ctx, C.woodDark, 5 * s);
  const w = 230 * s;
  ctx.beginPath(); rr(ctx, x - w / 2, yBase - 190 * s, w, 70 * s, 10 * s);
  fs(ctx, '#f0e4c6', 6 * s);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${38 * s}px Poppins`;
  ctx.fillStyle = OUT;
  ctx.fillText(text, x, yBase - 154 * s);
}

function crack(ctx, x, y, s, seed) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = OUT; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  let cx = 0, cy = 0;
  ctx.moveTo(0, 0);
  for (let i = 0; i < 7; i++) {
    cx += (((seed * (i + 3) * 37) % 60) - 30) * s;
    cy += 20 * s;
    ctx.lineTo(cx, cy);
  }
  ctx.stroke();
  ctx.restore();
}

function fog(ctx, W, H, t, strength) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const y = H * (0.42 + i * 0.17);
    const g = ctx.createLinearGradient(0, y - 90, 0, y + 90);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, `rgba(226,236,245,${(strength || 0.1) * (1 - i * 0.22)})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(Math.sin(t * 0.2 + i) * 40, 0);
    ctx.fillRect(-60, y - 90, W + 120, 180);
    ctx.restore();
  }
  ctx.restore();
}

function vignette(ctx, W, H, amt) {
  const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.22, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(12,6,26,${amt == null ? 0.42 : amt})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function rain(ctx, W, H, t, n) {
  ctx.strokeStyle = 'rgba(210,230,240,0.45)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (let i = 0; i < (n || 60); i++) {
    const x = (i * 137 + t * 220) % (W + 100) - 50;
    const y = (i * 211 + t * 900) % (H + 100) - 50;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 26); ctx.stroke();
  }
}

module.exports = {
  sky, sun, cloud, sea, waveWall, ground, wetSeabed, rock, fish, palm, woodHouse,
  debris, boat, net, mountain, labelChip, bigNumber, dateCard, hispaniola, pin,
  seismograph, newspaper, signPost, crack, fog, vignette, rain, grad, SKY,
};
