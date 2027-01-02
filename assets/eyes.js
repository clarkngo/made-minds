// Draws every mind as its eyes on a 160 x 100 canvas. One function per drawing type.
// o = options from data/minds.js, f = { t seconds, gx, gy gaze -1..1, open 0..1, hot 0..1 }
(() => {
const T = Math.PI * 2;
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
const mix = (h, k, a) => { const n = parseInt(h.slice(1), 16), to = a ?? 0; return "#" + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (to - v) * k).toString(16).padStart(2, "0")).join(""); };
const fill = (c, col) => { c.fillStyle = col; c.fillRect(0, 0, 160, 100); };
const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, T); c.fill(); };
const ring = (c, x, y, r, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, T); c.stroke(); };
const glow = (c, x, y, r, col, a = .6) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const box = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const plate = (c, bg) => { const g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, mix(bg, .14, 255)); g.addColorStop(1, mix(bg, .3)); c.fillStyle = g; c.fillRect(0, 0, 160, 100); };

const D = {
  lens(c, o, f) {
    plate(c, o.bg || "#15171a");
    const x = 80, y = 50, px = x + f.gx * 6, py = y + f.gy * 5;
    if (o.cube) { c.strokeStyle = "#9aa4ad"; c.lineWidth = 2; for (const k of [40, 120]) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 100); c.stroke(); } c.beginPath(); c.moveTo(0, 50); c.lineTo(160, 50); c.stroke(); }
    if (o.spokes) { c.strokeStyle = "#8c8f8c"; c.lineWidth = 7; for (let i = 0; i < 8; i++) { const a = i * T / 8 + f.gx * .5; c.beginPath(); c.moveTo(x + Math.cos(a) * 36, y + Math.sin(a) * 36); c.lineTo(x + Math.cos(a) * 52, y + Math.sin(a) * 52); c.stroke(); } }
    if (o.slot) { box(c, 20, 44, 120, 12, 6, "#23272a"); }
    disc(c, x, y, 40, "#8b9298"); disc(c, x, y, 37, "#0a0a0c"); ring(c, x, y, 29, 1.5, "rgba(255,255,255,.13)"); ring(c, x, y, 22, 1, "rgba(255,255,255,.1)");
    c.save(); c.beginPath(); c.arc(x, y, 37, 0, T); c.clip();
    glow(c, px, py, 34 + f.hot * 8, o.c, .95); disc(c, px, py, 12 + f.hot * 2, o.c); disc(c, px, py, 5, o.core);
    c.restore();
    c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, 31, -2.5, -1.8); c.stroke();
    if (o.dot) disc(c, 138, 78, 5, Math.sin(f.t * 3) > 0 ? o.dot : "#dfe9ff");
    if (o.pairdots) { disc(c, 20, 50, 4, o.c); disc(c, 140, 50, 4, o.c); }
  },
  twin(c, o, f) {
    plate(c, o.bg); if (o.split) { c.fillStyle = o.split; c.fillRect(0, 0, 80, 100); }
    if (o.horns) { c.fillStyle = "#0c0e10"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(80 + s * 18, 30); c.quadraticCurveTo(80 + s * 60, 26, 80 + s * 72, 0); c.lineTo(80 + s * 48, 0); c.quadraticCurveTo(80 + s * 40, 16, 80 + s * 8, 20); c.fill(); } }
    if (o.scan) for (let y = 2; y < 100; y += 5) { c.fillStyle = "rgba(80,150,255,.07)"; c.fillRect(0, y, 160, 1.5); }
    for (const s of [-1, 1]) {
      const x = 80 + s * o.gap, y = 50, r = o.r, px = x + f.gx * r * .3, py = y + f.gy * r * .28;
      if (!o.scan) disc(c, x, y, r + 6, mix(o.bg, .62));
      glow(c, x, y, r * 2.3 + f.hot * 8, o.c, .45);
      c.save();
      c.beginPath();
      const k = Math.max(.06, f.open);
      if (o.s === "oval") c.ellipse(px, py, r * 1.25, r * .82 * k, s * .12, 0, T);
      else c.ellipse(x, y, r, r * k, 0, 0, T);
      c.clip();
      if (o.s === "ring") { disc(c, x, y, r, "#14262e"); ring(c, px, py, r * .62, 4, o.c); disc(c, px, py, 3.5, "#fff"); }
      else { disc(c, x, y, r * 1.5, o.c); disc(c, px, py, r * .5, "rgba(255,255,255,.85)"); }
      if (o.s === "angry") { c.fillStyle = mix(o.bg, .62); c.beginPath(); c.moveTo(x - r * 2, y - r * 2); c.lineTo(x + r * 2, y - r * 2); c.lineTo(x + s * r * 1.2, y - r * .9); c.lineTo(x - s * r * 1.2, y + r * .25); c.fill(); }
      if (o.s === "droop") { c.fillStyle = mix(o.bg, .62); c.beginPath(); c.moveTo(x - r * 2, y - r * 2); c.lineTo(x + r * 2, y - r * 2); c.lineTo(x + s * r * 1.2, y + r * .55); c.lineTo(x - s * r * 1.2, y - r * .5); c.fill(); }
      if (o.mesh) { c.strokeStyle = "rgba(10,14,16,.65)"; c.lineWidth = 1.2; for (let i = -r; i <= r; i += 4) { c.beginPath(); c.moveTo(x + i, y - r); c.lineTo(x + i, y + r); c.moveTo(x - r, y + i); c.lineTo(x + r, y + i); c.stroke(); } }
      c.restore();
    }
    if (o.grill) for (let i = 0; i < 3; i++) box(c, 70, 80 + i * 5, 20, 2, 1, mix(o.bg, .5));
    if (o.mouth) { c.strokeStyle = o.c; c.lineWidth = 2; c.beginPath(); c.moveTo(58, 86); c.lineTo(70, 82); c.lineTo(90, 82); c.lineTo(102, 86); c.stroke(); }
  },
  bino(c, o, f) {
    plate(c, o.bg);
    for (const s of [-1, 1]) {
      c.save(); c.translate(80 + s * 30, 50); c.rotate(s * o.tilt);
      box(c, -28, -25, 56, 50, 17, "#3b3e42"); box(c, -25, -22, 50, 44, 15, "#9aa0a4");
      disc(c, 0, 0, 19, "#101317"); ring(c, 0, 0, 15, 1, "rgba(255,255,255,.18)");
      disc(c, f.gx * 5, f.gy * 5, 10 + f.hot * 2, mix(o.c, .62)); disc(c, f.gx * 5, f.gy * 5, 5, "#06080a"); disc(c, f.gx * 5 - 4, f.gy * 5 - 5, 3, o.c);
      const h = (1 - f.open) * 40; if (h > 1) { c.save(); c.beginPath(); c.arc(0, 0, 19, 0, T); c.clip(); c.fillStyle = "#70767a"; c.fillRect(-20, -20, 40, h); c.restore(); }
      if (o.brow) box(c, -26, -35 - f.hot * 4, 52, 8, 3, "#2b2e31");
      c.restore();
    }
  },
  visor(c, o, f) {
    plate(c, o.bg);
    const y = 50, h = o.h, w = 124, x = 18;
    if (o.blind) {
      box(c, 0, 0, 160, 24, 0, "#eeeeea"); c.fillStyle = "#17171a"; c.fillRect(0, y - h / 2 - 2, 160, h + 6);
      c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = 1.5; for (const k of [-6, 4]) { c.beginPath(); c.moveTo(0, y + k); c.quadraticCurveTo(80, y + k + 9 + f.gy * 4, 160, y + k); c.stroke(); }
      for (const s of [-1, 1]) glow(c, 80 + s * 32 + f.gx * 7, y + 2 + f.gy * 4, 15, o.c, .28 + f.hot * .35);
      return;
    }
    box(c, x - 7, y - h / 2 - 8, w + 14, h + 16, 10, mix(o.bg, .7)); if (o.tee) { box(c, 58, y, 44, 60, 4, mix(o.bg, .7)); box(c, 66, y, 28, 60, 3, "#08090a"); } box(c, x, y - h / 2, w, h, h / 3, "#08090a");
    c.save(); c.beginPath(); c.roundRect(x, y - h / 2, w, h, h / 3); c.clip();
    if (o.sweep) { const p = 80 + Math.sin(f.t * (1.7 + f.hot * 1.5)) * 50; for (let i = 0; i < 5; i++) { c.fillStyle = rgba(o.c, .25); c.fillRect(p - 24 + i * 5, y - h, 48 - i * 10, h * 2); } if (o.slit) { c.fillStyle = rgba(o.c, .25); c.fillRect(x, y - 1, w, 2); } }
    else if (o.pupils || o.twin || o.tee) {
      c.fillStyle = o.pupils ? o.c : mix(o.c, .82); c.fillRect(x, y - h, w, h * 2);
      for (const s of [-1, 1]) { const px = 80 + s * 30 + f.gx * 10, py = y + f.gy * 4; if (o.pupils) { c.fillStyle = "#151515"; c.fillRect(px - 5, py - 5, 10, 10); } else { glow(c, px, py, 18, o.c, .9); box(c, px - 9, py - 4 * f.open, 18, 8 * f.open, 2, o.c); } }
      if (f.open < .99) { c.fillStyle = mix(o.bg, .35); c.fillRect(x, y - h / 2, w, h * (1 - f.open)); }
    } else { c.fillStyle = rgba(o.c, .3 + f.hot * .3); c.fillRect(x, y - h, w, h * 2); glow(c, 80 + f.gx * 40, y, 34, o.c, 1); }
    c.restore();
    if (o.sweep) glow(c, 80 + Math.sin(f.t * (1.7 + f.hot * 1.5)) * 50, y, 24, o.c, .5);
    if (o.twin) for (const s of [-1, 1]) { c.fillStyle = mix(o.bg, .5); c.beginPath(); c.moveTo(80 + s * 54, 30); c.lineTo(80 + s * 62, 2); c.lineTo(80 + s * 70, 30); c.fill(); }
  },
  human(c, o, f) {
    plate(c, o.skin);
    const gx = o.away ? (f.gx > 0 ? -1 : 1) : f.gx, gy = o.away ? .55 : f.gy;
    if (o.half) { c.fillStyle = "#b98f74"; c.beginPath(); c.moveTo(0, 0); c.lineTo(86, 0); c.lineTo(76, 22); c.lineTo(88, 44); c.lineTo(74, 66); c.lineTo(84, 100); c.lineTo(0, 100); c.fill(); }
    if (o.mesh) { c.strokeStyle = "rgba(60,70,78,.5)"; c.lineWidth = 1; for (let y = 0; y < 12; y++) for (let x = 0; x < 6; x++) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * T / 6; c.lineTo(122 + x * 9 + Math.cos(a) * 5, y * 10 + (x % 2) * 5 + Math.sin(a) * 5); } c.closePath(); if (x > 1 || y > 8 || y < 2) c.stroke(); } }
    if (o.glow) for (let y = 1; y < 100; y += 4) { c.fillStyle = rgba(o.c, .1); c.fillRect(0, y, 160, 1.4); }
    if (o.cube) { c.strokeStyle = rgba(o.c, .35); c.lineWidth = 1; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 23, 0); c.lineTo(i * 23, 100); c.moveTo(0, i * 15); c.lineTo(160, i * 15); c.stroke(); } }
    for (const s of [-1, 1]) {
      const x = 80 + s * 36, y = 53, w = 25, mech = o.metal && !(o.half && s < 0), up = (o.wide ? 19 : 14) * f.open + f.hot * 2 * f.open, dn = (o.wide ? 12 : 9) * (.25 + .75 * f.open);
      const col = o.c2 && s > 0 ? o.c2 : o.half && s < 0 ? "#7a95a3" : o.c;
      const shape = () => { c.beginPath(); c.moveTo(x - w, y + (s < 0 ? -2 : 2)); c.quadraticCurveTo(x, y - up * 1.9, x + w, y + (s < 0 ? 2 : -2)); c.quadraticCurveTo(x, y + dn * 1.9, x - w, y + (s < 0 ? -2 : 2)); };
      glow(c, x, y, 36, "#000000", .22);
      c.save(); shape(); c.fillStyle = mech ? "#0b0d10" : o.glow ? mix(o.c, .45, 255) : "#f1eee8"; c.fill(); c.clip();
      const ix = x + gx * 8, iy = y - 1 + gy * 4, r = 11.5;
      if (mech) glow(c, ix, iy, 26, col, .9);
      disc(c, ix, iy, r, mix(col, .55)); disc(c, ix, iy, r - 1.5, col);
      c.strokeStyle = mix(col, .4); c.lineWidth = .8; for (let i = 0; i < 16; i++) { const a = i * T / 16; c.beginPath(); c.moveTo(ix + Math.cos(a) * 5, iy + Math.sin(a) * 5); c.lineTo(ix + Math.cos(a) * 9.5, iy + Math.sin(a) * 9.5); c.stroke(); }
      if (o.shine) glow(c, ix, iy, 12, o.shine, .75);
      disc(c, ix, iy, o.cold ? 3 : 4.6 + f.hot * 1.2, mech ? "#fff" : "#0c0b0c");
      disc(c, ix - 4, iy - 4.5, 2.3, "rgba(255,255,255,.9)");
      if (!mech) { c.fillStyle = "rgba(0,0,0,.14)"; c.fillRect(x - w, y - up * 1.3, w * 2, up * .5); }
      c.restore();
      c.strokeStyle = mix(o.half && s < 0 ? "#b98f74" : o.skin, .78); c.lineCap = "round"; c.lineWidth = o.lash ? 3.6 : 2.4; c.beginPath(); c.moveTo(x - w, y + (s < 0 ? -2 : 2)); c.quadraticCurveTo(x, y - up * 1.9, x + w, y + (s < 0 ? 2 : -2)); c.stroke();
      if (o.lash) { c.lineWidth = 2; for (let i = 0; i < 3; i++) { const bx = x + s * (14 + i * 5); c.beginPath(); c.moveTo(bx, y - 11 * f.open + i * 4); c.lineTo(bx + s * 4, y - 17 * f.open + i * 4); c.stroke(); } }
      if (!o.glow && !mech) { c.globalAlpha = .6; c.lineWidth = 4; c.beginPath(); c.moveTo(x - s * 21, y - 27 - f.hot * 3 + (o.away ? -3 : 0)); c.quadraticCurveTo(x + s * 4, y - 36 - f.hot * 3, x + s * 25, y - 25 - f.hot * 2); c.stroke(); c.globalAlpha = 1; }
    }
    if (o.led) { const a = .55 + .45 * Math.sin(f.t * 3); glow(c, 147, 24, 14, o.led, a * .8); ring(c, 147, 24, 6, 2.6, o.led); }
    if (o.nodes) for (const [x, y] of [[80, 12], [66, 24], [94, 24]]) { glow(c, x, y, 12, o.c, .7); disc(c, x, y, 4.5, o.c); }
    if (o.gem) { glow(c, 80, 20, 20, "#ffe14d", .8); c.fillStyle = "#ffe14d"; c.beginPath(); c.ellipse(80, 20, 5, 8, 0, 0, T); c.fill(); }
    if (o.chip) { box(c, 70, 76, 20, 15, 2, "#14181b"); c.fillStyle = "#e6c26a"; for (let i = 0; i < 4; i++) { c.fillRect(72 + i * 5, 72, 2, 4); c.fillRect(72 + i * 5, 91, 2, 4); } disc(c, 80, 83.5, 2.5, Math.sin(f.t * 4) > 0 ? "#ff4b2e" : "#5a1a10"); }
    if (o.clock) { c.fillStyle = "rgba(255,255,255,.2)"; c.fillRect(20, 88, 120, 3); c.fillStyle = "#ff5a3c"; c.fillRect(20, 88, 120 * (1 - (f.t % 30) / 30), 3); }
    if (o.glitch) glitch(c, f);
  },
  anime(c, o, f) {
    plate(c, o.skin);
    if (o.toon) { for (const s of [-1, 1]) { const x = 80 + s * 17; c.fillStyle = "#fff"; c.strokeStyle = "#10212c"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, 44, 17, 24 * Math.max(.08, f.open), 0, 0, T); c.fill(); c.stroke(); if (f.open > .4) disc(c, x - s * 5 + f.gx * 6, 46 + f.gy * 9, 4 + f.hot, o.c); } disc(c, 80, 76, 9, "#dd2f2a"); disc(c, 77, 73, 2.5, "#fff"); return; }
    for (const s of [-1, 1]) {
      const x = 80 + s * 35, y = 52, w = 20, h = (o.tired ? 15 : 24) * Math.max(.06, f.open);
      const shape = () => { c.beginPath(); c.moveTo(x - w, y - h * .5); c.quadraticCurveTo(x, y - h * 1.35, x + w, y - h * .5); c.quadraticCurveTo(x + w * .9, y + h, x, y + h); c.quadraticCurveTo(x - w * .9, y + h, x - w, y - h * .5); };
      c.save(); shape(); c.fillStyle = "#fff"; c.fill(); c.clip();
      const ix = x + f.gx * 5, iy = y + f.gy * 5, g = c.createLinearGradient(0, iy - 20, 0, iy + 20); g.addColorStop(0, mix(o.c, .65)); g.addColorStop(.6, o.c); g.addColorStop(1, mix(o.c, .5, 255));
      c.fillStyle = g; c.beginPath(); c.ellipse(ix, iy, 13, 19, 0, 0, T); c.fill(); c.fillStyle = "#15101a"; c.beginPath(); c.ellipse(ix, iy, 5.5, 9 + f.hot * 2, 0, 0, T); c.fill();
      if (o.data) { c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1; c.setLineDash([3, 3]); c.lineDashOffset = -f.t * 8; c.beginPath(); c.ellipse(ix, iy, 9.5, 14, 0, 0, T); c.stroke(); c.setLineDash([]); }
      disc(c, ix - 5, iy - 9, 4.5, "#fff"); disc(c, ix + 5, iy + 8, 2.3, "rgba(255,255,255,.85)");
      c.restore();
      c.strokeStyle = "#251a1c"; c.lineCap = "round"; c.lineWidth = o.lash ? 5 : 4; c.beginPath(); c.moveTo(x - w - 1, y - h * .5); c.quadraticCurveTo(x, y - h * 1.35, x + w + 1, y - h * .5); if (o.lash) c.lineTo(x + s * (w + 5), y - h * .5 + (s > 0 ? -5 : 0)); c.stroke();
      if (o.tired) { c.lineWidth = 1.4; c.globalAlpha = .45; c.beginPath(); c.moveTo(x - 14, y + 22); c.quadraticCurveTo(x, y + 27, x + 14, y + 22); c.stroke(); c.globalAlpha = 1; }
      c.lineWidth = 3; c.beginPath(); c.moveTo(x - s * 16, 20 - f.hot * 3); c.quadraticCurveTo(x, 13 - f.hot * 3, x + s * 20, 20 - f.hot * 3); c.stroke();
    }
    if (o.specs) { for (const s of [-1, 1]) ring(c, 80 + s * 35, 52, 30, 4, "#2a2230"); c.lineWidth = 4; c.beginPath(); c.moveTo(74, 48); c.lineTo(86, 48); c.stroke(); }
  },
  wave(c, o, f) {
    fill(c, o.bg || "#0b1016");
    const amp = .45 + f.hot * .55 + .15 * Math.sin(f.t * 1.3);
    if (o.mode === "line") { for (let k = 0; k < 3; k++) { c.strokeStyle = rgba(o.c, [1, .4, .2][k]); c.lineWidth = [3, 2, 2][k]; c.beginPath(); for (let x = 14; x <= 146; x += 2) { const e = Math.sin((x - 14) / 132 * Math.PI) ** 2; c.lineTo(x, 50 + f.gy * 4 + Math.sin(x * .11 + f.t * (3 + k) + k + f.gx) * Math.sin(x * .037 - f.t) * 30 * e * amp); } c.stroke(); } }
    else if (o.mode === "bars") for (let i = 0; i < 17; i++) { const e = Math.sin((i + 1) / 18 * Math.PI), h = 6 + Math.abs(Math.sin(i * 1.7 + f.t * 4)) * 58 * e * amp; box(c, 17 + i * 7.5, 50 - h / 2, 4, h, 2, rgba(o.c, .4 + .6 * e)); }
    else { const x = 80 + f.gx * 4, y = 50 + f.gy * 3; glow(c, x, y, 46, o.c, .35); for (let k = 0; k < 4; k++) { c.strokeStyle = rgba(o.c, 1 - k * .2); c.lineWidth = [4, 1.5, 3, 1][k]; c.beginPath(); const a = f.t * (k % 2 ? -.8 : .6) * (1 + k * .3); c.arc(x, y, 12 + k * 9, a, a + T * [.8, .5, .62, .9][k]); c.stroke(); } disc(c, x, y, 5 + amp * 3, o.c); }
  },
  text(c, o, f) {
    fill(c, "#0a0e0d"); glow(c, 80, 50, 80, o.c, .12);
    c.fillStyle = o.c; c.font = "700 22px ui-monospace, Menlo, monospace"; c.textAlign = "center"; c.textBaseline = "middle";
    o.t.forEach((s, i) => c.fillText(s, 80, 36 + i * 28)); if (f.t % 1.1 < .6) c.fillRect(80 + c.measureText(o.t[1]).width / 2 + 5, 55, 9, 18);
    for (let y = 0; y < 100; y += 3) { c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(0, y, 160, 1); }
  },
  smile(c, o, f) {
    plate(c, o.bg); const x = 80 + f.gx * 3, y = 50 + f.gy * 2;
    if (o.angry) { glow(c, x, y, 60, "#ff3d8b", .5); c.strokeStyle = o.c; c.lineWidth = 6; c.lineCap = "round"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 34, y - 24); c.lineTo(x + s * 14, y - 13); c.stroke(); disc(c, x + s * 23, y - 2, 6 * Math.max(.2, f.open), o.c); } c.beginPath(); c.arc(x, y + 40, 20, Math.PI + .6, -.6); c.stroke(); return; }
    box(c, 30, 8, 100, 84, 8, "#1b1e1f"); disc(c, x, y, 34, o.c); c.fillStyle = "#1b1e1f"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 11 + f.gx * 2, y - 9, 4, 7 * Math.max(.1, f.open), 0, 0, T); c.fill(); }
    c.strokeStyle = "#1b1e1f"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.arc(x, y + 1, 19, .35 - f.hot * .15, Math.PI - .35 + f.hot * .15); c.stroke();
  },
  multi(c, o, f) { plate(c, o.bg); for (const [x, y, r] of o.pts) { const X = 80 + x, Y = 52 + y; disc(c, X, Y, r + 5, mix(o.bg, .4)); disc(c, X, Y, r, o.c); ring(c, X, Y, r * .7, 1, "#b9c4d4"); disc(c, X + f.gx * r * .45, Y + f.gy * r * .45, r * .3 + f.hot, "#14181f"); } },
  hex(c, o, f) {
    fill(c, "#110c06"); const n = ["1", "2", "3"], vote = Math.floor(f.t / 2.5) % 4;
    [[80, 27], [46, 69], [114, 69]].forEach(([x, y], i) => { c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(x + Math.cos(k * T / 6) * 27, y + Math.sin(k * T / 6) * 23); c.closePath(); const no = vote === i; c.fillStyle = no ? "#c2281b" : rgba(o.c, .85); c.fill(); c.strokeStyle = "#ffd89a"; c.lineWidth = 1.5; c.stroke(); disc(c, x + f.gx * 7, y + f.gy * 6, 7 + f.hot * 2, "#1a0f04"); disc(c, x + f.gx * 9, y + f.gy * 7.5, 2, "#ffe9c2"); });
  },
  slab(c, o, f) {
    fill(c, "#23282b"); for (let i = 0; i < 4; i++) { const g = c.createLinearGradient(i * 40, 0, i * 40 + 40, 0); g.addColorStop(0, "#9ba3a6"); g.addColorStop(.5, "#70797d"); g.addColorStop(1, "#4c5457"); c.fillStyle = g; c.fillRect(i * 40 + 1, i % 2 ? 3 : 0, 38, 100); }
    box(c, 46, 30, 68, 34, 2, "#0a0f12"); c.fillStyle = rgba(o.c, .9); for (let i = 0; i < 5; i++) c.fillRect(51, 35 + i * 5, 12 + Math.abs(Math.sin(i * 2.3 + Math.floor(f.t * 2))) * 34, 2); disc(c, 105 + f.gx * 3, 47 + f.gy * 3, 4 + f.hot, o.c);
  },
  glasses(c, o, f) {
    plate(c, o.skin); c.strokeStyle = "#16181a"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 42); c.lineTo(160, 42); c.stroke(); c.lineWidth = 4; c.globalAlpha = .5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(80 + s * 16, 27 + f.hot * 3); c.lineTo(80 + s * 58, 20); c.stroke(); } c.globalAlpha = 1;
    for (const s of [-1, 1]) { const x = 80 + s * 34; c.save(); c.beginPath(); c.moveTo(x - s * 27, 38); c.lineTo(x + s * 27, 38); c.quadraticCurveTo(x + s * 28, 66, x + s * 4, 68); c.quadraticCurveTo(x - s * 24, 66, x - s * 27, 38); c.closePath(); c.fillStyle = "#0b0d0e"; c.fill(); c.clip(); c.fillStyle = rgba(o.c, .75); for (let i = 0; i < 9; i++) { const yy = (f.t * (14 + i * 3) + i * 31) % 50; for (let k = 0; k < 4; k++) { c.globalAlpha = 1 - k * .25; c.fillRect(x - 24 + i * 6, 34 + yy - k * 5, 2, 3); } } c.globalAlpha = 1; c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.moveTo(x - 10 + f.gx * 10, 34); c.lineTo(x + 2 + f.gx * 10, 34); c.lineTo(x - 12 + f.gx * 10, 70); c.lineTo(x - 24 + f.gx * 10, 70); c.fill(); c.restore(); }
  },
  claw(c, o, f) { // no eyes at all: a gripper that opens, closes and looks where it points
    plate(c, o.bg); const x = 80 + f.gx * 9, y = 30 + f.gy * 5, a = .2 + .22 * (Math.sin(f.t * 1.7) * .5 + .5) + f.hot * .22;
    box(c, x - 11, -4, 22, y - 6, 3, mix(o.c, .45)); box(c, x - 25, y - 15, 50, 19, 6, o.c); disc(c, x, y - 5, 6, "#15181a"); disc(c, x, y - 5, 2.6, "#ff5a3c");
    for (const s of [-1, 1]) { c.save(); c.translate(x + s * 17, y + 3); c.rotate(-s * a); box(c, -5, -3, 10, 30, 4, o.c); c.translate(0, 26); c.rotate(s * (a + .42)); box(c, -4.5, -4, 9, 27, 3, mix(o.c, .2)); box(c, s < 0 ? 0 : -6, 11, 6, 12, 2, "#1b1e20"); c.restore(); disc(c, x + s * 17, y + 3, 5, mix(o.c, .5)); }
  },
  servbot(c, o, f) { plate(c, o.bg); const x = f.gx * 5, y = 42 + f.gy * 4; for (const s of [-1, 1]) { c.fillStyle = o.c; c.beginPath(); c.ellipse(80 + s * 27 + x, y, 9 + f.hot, (12 + f.hot) * Math.max(.1, f.open), 0, 0, T); c.fill(); } c.beginPath(); c.moveTo(56 + x, 64 + f.gy * 3); c.quadraticCurveTo(80 + x, 96 + f.hot * 4 + f.gy * 3, 104 + x, 64 + f.gy * 3); c.closePath(); c.fill(); },
  baymax(c, o, f) { plate(c, o.bg); const x = f.gx * 5, y = 50 + f.gy * 4; c.strokeStyle = "#17191a"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(50 + x, y); c.lineTo(110 + x, y); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = "#17191a"; c.beginPath(); c.ellipse(80 + s * 32 + x, y, 9.5 + f.hot, (9.5 + f.hot) * Math.max(.12, f.open), 0, 0, T); c.fill(); } },
  hive(c, o, f) {
    fill(c, "#0d1013"); glow(c, 80, 50, 90, o.c, .14); const n = o.n, R = n > 12 ? 8 : n > 6 ? 11 : n > 1 ? 14 : 24;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, d = n === 1 ? 0 : Math.sqrt((i + .5) / n), x = 80 + Math.cos(a) * d * 62, y = 50 + Math.sin(a) * d * 36, k = Math.max(.08, Math.min(1, 1.6 * Math.abs(Math.sin(f.t * .35 + i * 1.9)) + f.hot));
      c.save(); c.beginPath(); c.ellipse(x, y, R * 1.15, R * .72 * k, 0, 0, T); c.fillStyle = o.lens ? "#1f2428" : "#e9efec"; c.fill(); c.clip(); glow(c, x + f.gx * R * .4, y + f.gy * R * .25, R, o.c, 1); disc(c, x + f.gx * R * .4, y + f.gy * R * .25, R * .5, o.c); disc(c, x + f.gx * R * .4, y + f.gy * R * .25, R * .22, "#0a0a0a"); c.restore();
    }
    if (o.box) { c.strokeStyle = o.c; c.lineWidth = 2.5; const q = 36 + f.hot * 3; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { c.beginPath(); c.moveTo(80 + sx * q, 50 + sy * (q - 12)); c.lineTo(80 + sx * q, 50 + sy * q); c.lineTo(80 + sx * (q - 12), 50 + sy * q); c.stroke(); } }
    if (o.glitch) glitch(c, f);
  },
};
function glitch(c, f) { // shift a few bands sideways
  if ((f.t * .7) % 1 > .35 && !f.hot) return;
  const k = c.canvas.width / 160, q = Math.floor(f.t * 12);
  for (let i = 0; i < 4; i++) { const y = (Math.sin(q * 7.1 + i * 13) * .5 + .5) * 88, dx = Math.sin(q * 3.3 + i * 5) * 10; c.drawImage(c.canvas, 0, y * k, c.canvas.width, 8 * k, dx, y, 160, 8); }
}
window.drawEye = (canvas, [type, o], f) => {
  const c = canvas.getContext("2d"), k = canvas.width / 160;
  c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1; c.lineCap = "butt"; D[type](c, o, f);
};
window.EYE_BLINKS = new Set(["twin", "bino", "human", "anime", "smile", "baymax", "visor"]);
})();
