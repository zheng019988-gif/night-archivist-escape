// Drawing the archive room: one frame, moonlit, every lock and clue visible.
import { DIAL_SYMBOLS } from './puzzles.js';

export const W = 1280, H = 720;
export const HOTSPOTS = [
  { id: 'window', x: 56, y: 64, w: 210, h: 286, label: 'Window' },
  { id: 'plaque', x: 296, y: 76, w: 196, h: 84, label: 'Founding plaque' },
  { id: 'clock', x: 522, y: 72, w: 128, h: 128, label: 'Stopped clock' },
  { id: 'painting', x: 700, y: 66, w: 220, h: 120, label: 'Painting' },
  { id: 'desk', x: 64, y: 396, w: 380, h: 176, label: 'Desk drawer · keypad lock' },
  { id: 'books', x: 470, y: 238, w: 220, h: 334, label: 'Bookshelf' },
  { id: 'cabinet', x: 722, y: 206, w: 188, h: 366, label: 'Glass cabinet · key lock' },
  { id: 'fusebox', x: 928, y: 292, w: 66, h: 112, label: 'Fuse box' },
  { id: 'door', x: 1016, y: 104, w: 204, h: 478, label: 'Archive door · dial lock' },
  { id: 'rug', x: 330, y: 566, w: 520, h: 66, label: 'Patterned rug' },
];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
export function drawSymbol(c, name, x, y, s, color) {
  c.save(); c.translate(x, y); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = s * 0.14; c.lineCap = 'round';
  if (name === 'moon') { c.beginPath(); c.arc(0, 0, s * 0.62, Math.PI * 0.35, Math.PI * 1.65); c.arc(s * 0.34, 0, s * 0.5, Math.PI * 1.55, Math.PI * 0.45, true); c.closePath(); c.fill(); }
  else if (name === 'star') { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.3 : s * 0.68, a = -Math.PI / 2 + i * Math.PI / 5; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
  else if (name === 'wave') { for (const dy of [-0.28, 0.12]) { c.beginPath(); for (let i = 0; i <= 24; i++) { const px = -s * 0.7 + (i / 24) * s * 1.4, py = s * dy + Math.sin(i / 24 * Math.PI * 2) * s * 0.16; c[i ? 'lineTo' : 'moveTo'](px, py); } c.stroke(); } }
  else if (name === 'key') { c.beginPath(); c.arc(-s * 0.32, 0, s * 0.34, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.72, 0); c.moveTo(s * 0.48, 0); c.lineTo(s * 0.48, s * 0.34); c.moveTo(s * 0.72, 0); c.lineTo(s * 0.72, s * 0.42); c.stroke(); }
  else if (name === 'eye') { c.beginPath(); c.moveTo(-s * 0.72, 0); c.quadraticCurveTo(0, -s * 0.66, s * 0.72, 0); c.quadraticCurveTo(0, s * 0.66, -s * 0.72, 0); c.stroke(); c.beginPath(); c.arc(0, 0, s * 0.24, 0, 7); c.fill(); }
  else if (name === 'sun') { c.beginPath(); c.arc(0, 0, s * 0.36, 0, 7); c.fill(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * s * 0.52, Math.sin(a) * s * 0.52); c.lineTo(Math.cos(a) * s * 0.76, Math.sin(a) * s * 0.76); c.stroke(); } }
  c.restore();
}
function lockBadge(c, x, y, open, n) {
  c.save();
  c.fillStyle = open ? '#2e7d5b' : '#5a3b3b'; rr(c, x, y, 34, 34, 8); c.fill();
  c.strokeStyle = open ? '#9fe8c4' : '#e8b4a0'; c.lineWidth = 2.5;
  c.beginPath(); c.arc(x + 17, y + 15, 7, Math.PI, open ? Math.PI * 1.7 : 0); c.stroke();
  c.fillStyle = open ? '#c9f5dd' : '#f3d9cf'; rr(c, x + 8, y + 15, 18, 13, 3); c.fill();
  c.fillStyle = '#20303a'; c.font = 'bold 11px Georgia'; c.textAlign = 'center'; c.fillText(n, x + 17, y + 25);
  c.restore();
}

export function drawRoom(c, s, hover, t) {
  const shakeX = s.shake > 0 ? Math.sin(t * 70) * 5 * s.shake : 0;
  c.save(); c.translate(shakeX, 0);
  // wall and floor
  c.fillStyle = grad(c, 0, 0, 0, 540, [[0, '#26344d'], [0.7, '#1c2940'], [1, '#162136']]); c.fillRect(0, 0, W, 545);
  c.fillStyle = grad(c, 0, 545, 0, 100, [[0, '#4a3421'], [1, '#2e1f13']]); c.fillRect(0, 545, W, 100);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
  for (let x = 0; x < W; x += 128) { c.beginPath(); c.moveTo(x, 545); c.lineTo(x - 40, 645); c.stroke(); }
  c.fillStyle = 'rgba(255,214,150,.05)';
  for (let x = 24; x < W; x += 96) c.fillRect(x, 0, 2, 545);
  c.fillStyle = '#101a2c'; c.fillRect(0, 532, W, 14);
  // title + lock progress
  c.fillStyle = '#e9dfc8'; c.font = '600 25px Georgia'; c.textAlign = 'left';
  c.fillText('THE NIGHT ARCHIVIST', 34, 42);
  c.fillStyle = '#93a7c4'; c.font = '14px Georgia'; c.fillText('an escape room in three locks', 36, 62);
  lockBadge(c, 1108, 18, s.drawerOpen, '1');
  lockBadge(c, 1152, 18, s.cabinetOpen, '2');
  lockBadge(c, 1196, 18, s.escaped, '3');

  drawWindow(c, t); drawPlaque(c); drawClock(c); drawPainting(c, s);
  drawDesk(c, s, t); drawBooks(c); drawCabinet(c, s); drawFuseBox(c, s, t); drawDoor(c, s, t); drawRug(c);

  // moonlight shaft + lamp glow
  const shaft = c.createLinearGradient(120, 90, 520, 620);
  shaft.addColorStop(0, 'rgba(170,200,255,.16)'); shaft.addColorStop(1, 'rgba(170,200,255,0)');
  c.fillStyle = shaft; c.beginPath(); c.moveTo(80, 80); c.lineTo(250, 80); c.lineTo(560, 640); c.lineTo(240, 640); c.closePath(); c.fill();
  const lamp = c.createRadialGradient(392, 392, 8, 392, 392, 190);
  lamp.addColorStop(0, 'rgba(255,196,110,.34)'); lamp.addColorStop(1, 'rgba(255,196,110,0)');
  c.fillStyle = lamp; c.fillRect(190, 190, 404, 404);
  if (s.powerOn) { const p = c.createRadialGradient(1118, 120, 6, 1118, 120, 260); p.addColorStop(0, 'rgba(150,255,205,.20)'); p.addColorStop(1, 'rgba(150,255,205,0)'); c.fillStyle = p; c.fillRect(850, 0, 430, 420); }

  // hover highlight + label
  const hs = HOTSPOTS.find(h => h.id === hover);
  if (hs && !s.overlay && !s.escaped) {
    c.strokeStyle = `rgba(255,214,140,${0.55 + Math.sin(t * 5) * 0.25})`; c.lineWidth = 2.5;
    rr(c, hs.x, hs.y, hs.w, hs.h, 12); c.stroke();
    c.font = '600 16px Georgia'; const tw = c.measureText(hs.label).width + 22;
    const lx = Math.min(W - tw - 8, Math.max(8, hs.x + hs.w / 2 - tw / 2)), ly = Math.max(70, hs.y - 36);
    c.fillStyle = 'rgba(10,14,24,.88)'; rr(c, lx, ly, tw, 28, 8); c.fill();
    c.fillStyle = '#ffe2ae'; c.textAlign = 'center'; c.fillText(hs.label, lx + tw / 2, ly + 19);
  }
  c.restore();
  drawHud(c, s, t);
  if (s.overlay) drawOverlay(c, s, t);
  if (s.escaped) drawEscaped(c, s, t);
}

function drawWindow(c, t) {
  c.fillStyle = '#0a1226'; rr(c, 56, 64, 210, 286, 8); c.fill();
  const sky = grad(c, 0, 64, 0, 350, [[0, '#101d3d'], [1, '#27406e']]); c.fillStyle = sky; rr(c, 66, 74, 190, 266, 5); c.fill();
  for (let i = 0; i < 46; i++) { const x = 74 + ((i * 73) % 176), y = 82 + ((i * 41) % 240); c.fillStyle = `rgba(255,255,240,${0.35 + ((i * 7) % 10) / 16})`; c.fillRect(x, y, 2, 2); }
  c.fillStyle = '#f4ecd2'; c.beginPath(); c.arc(196, 128, 30, 0, 7); c.fill();
  c.fillStyle = 'rgba(190,175,140,.5)'; c.beginPath(); c.arc(186, 118, 6, 0, 7); c.arc(206, 140, 4, 0, 7); c.fill();
  c.fillStyle = '#0d1830'; c.beginPath(); c.moveTo(66, 340); c.lineTo(120, 286); c.lineTo(168, 322); c.lineTo(214, 292); c.lineTo(256, 330); c.lineTo(256, 340); c.closePath(); c.fill();
  c.strokeStyle = '#3c2c1c'; c.lineWidth = 8; rr(c, 60, 68, 202, 278, 7); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(161, 70); c.lineTo(161, 346); c.moveTo(62, 206); c.lineTo(260, 206); c.stroke();
  c.fillStyle = '#54381f'; c.fillRect(48, 348, 226, 12);
  // plant on sill
  c.fillStyle = '#7a4a2a'; c.beginPath(); c.moveTo(96, 348); c.lineTo(104, 322); c.lineTo(132, 322); c.lineTo(140, 348); c.closePath(); c.fill();
  c.strokeStyle = '#3f7d4e'; c.lineWidth = 4; c.lineCap = 'round';
  for (const dx of [-16, -6, 4, 14]) { c.beginPath(); c.moveTo(118, 324); c.quadraticCurveTo(118 + dx, 300, 118 + dx * 1.7, 288 + Math.abs(dx)); c.stroke(); }
}
function drawPlaque(c) {
  c.fillStyle = grad(c, 0, 76, 0, 160, [[0, '#8a6a35'], [0.5, '#c9a45c'], [1, '#7c5c2b']]); rr(c, 296, 76, 196, 84, 8); c.fill();
  c.strokeStyle = '#5e451e'; c.lineWidth = 3; rr(c, 304, 84, 180, 68, 6); c.stroke();
  c.fillStyle = '#3a2c12'; c.textAlign = 'center';
  c.font = '600 15px Georgia'; c.fillText('· THE ARCHIVE ·', 394, 108);
  c.font = 'bold 30px Georgia'; c.fillText('EST. 19', 372, 142);
  c.strokeStyle = 'rgba(58,44,18,.75)'; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(428 + i * 4, 120 + i * 5); c.lineTo(462 - i * 3, 138 - i * 2); c.stroke(); }
}
function drawClock(c) {
  c.fillStyle = '#3c2c1c'; c.beginPath(); c.arc(586, 136, 64, 0, 7); c.fill();
  c.fillStyle = '#efe6cf'; c.beginPath(); c.arc(586, 136, 54, 0, 7); c.fill();
  c.fillStyle = '#33404f'; c.font = 'bold 15px Georgia'; c.textAlign = 'center';
  for (let n = 1; n <= 12; n++) { const a = n * Math.PI / 6 - Math.PI / 2; c.fillText(String(n), 586 + Math.cos(a) * 42, 141 + Math.sin(a) * 42); }
  const hand = (a, len, w) => { c.strokeStyle = '#22303f'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(586, 136); c.lineTo(586 + Math.cos(a) * len, 136 + Math.sin(a) * len); c.stroke(); };
  hand((7.7 / 12) * Math.PI * 2 - Math.PI / 2, 30, 6);   // hour near 8
  hand((42 / 60) * Math.PI * 2 - Math.PI / 2, 44, 4);    // minute on 42
  c.fillStyle = '#8a3b2e'; c.beginPath(); c.arc(586, 136, 5, 0, 7); c.fill();
  c.fillStyle = '#93a7c4'; c.font = 'italic 13px Georgia'; c.fillText('stopped', 586, 216);
}
function drawPainting(c, s) {
  c.fillStyle = '#6d5126'; rr(c, 700, 66, 220, 120, 5); c.fill();
  c.fillStyle = grad(c, 0, 74, 0, 178, [[0, '#1d3350'], [1, '#0f1e33']]); c.fillRect(708, 74, 204, 104);
  drawSymbol(c, 'moon', 752, 112, 30, '#e9dfc8');
  drawSymbol(c, 'wave', 812, 146, 42, '#7fb2d9');
  drawSymbol(c, 'star', 874, 104, 22, '#ffd98a');
  c.fillStyle = 'rgba(233,223,200,.75)'; c.font = 'italic 13px Georgia'; c.textAlign = 'center';
  c.fillText('“what the tide keeps”', 810, 200);
}
function drawDesk(c, s, t) {
  c.fillStyle = '#2a1c10'; c.fillRect(78, 556, 16, 30); c.fillRect(412, 556, 16, 30);
  c.fillStyle = grad(c, 0, 396, 0, 572, [[0, '#6b4a2c'], [1, '#4a3018']]); rr(c, 64, 452, 380, 118, 6); c.fill();
  c.fillStyle = '#7d5836'; rr(c, 54, 436, 400, 22, 6); c.fill();
  // papers + lamp
  c.save(); c.translate(150, 428); c.rotate(-0.06); c.fillStyle = '#e8e0c8'; c.fillRect(-52, -8, 104, 14); c.fillStyle = '#b9ac8a'; for (let i = 0; i < 3; i++) c.fillRect(-44, -4 + i * 4, 88, 1.6); c.restore();
  c.strokeStyle = '#22303f'; c.lineWidth = 6; c.beginPath(); c.moveTo(392, 438); c.lineTo(392, 398); c.stroke();
  c.fillStyle = '#2e7d5b'; c.beginPath(); c.moveTo(362, 398); c.lineTo(422, 398); c.lineTo(408, 372); c.lineTo(376, 372); c.closePath(); c.fill();
  c.fillStyle = `rgba(255,220,150,${0.75 + Math.sin(t * 3) * 0.1})`; c.beginPath(); c.arc(392, 400, 7, 0, 7); c.fill();
  // drawer front + keypad
  const open = s.drawerOpen;
  c.fillStyle = open ? '#3a2812' : '#5d3f22'; rr(c, 92, 474, 240, 78, 6); c.fill();
  c.strokeStyle = '#33200e'; c.lineWidth = 3; rr(c, 92, 474, 240, 78, 6); c.stroke();
  if (open) {
    c.fillStyle = '#241708'; rr(c, 100, 482, 224, 62, 4); c.fill();
    if (!s.inventory.includes('brass-key')) drawSymbol(c, 'key', 170, 512, 30, '#e8c56a');
    c.fillStyle = '#e8e0c8'; c.fillRect(228, 492, 74, 42);
    c.fillStyle = '#8a7a55'; for (let i = 0; i < 4; i++) c.fillRect(236, 500 + i * 8, 58, 2);
    c.fillStyle = '#9fe8c4'; c.font = '600 14px Georgia'; c.textAlign = 'left'; c.fillText('drawer open', 100, 470);
  } else {
    c.fillStyle = '#c9a45c'; rr(c, 188, 502, 48, 12, 6); c.fill();
    // glowing keypad
    c.fillStyle = '#141c28'; rr(c, 348, 470, 76, 88, 8); c.fill();
    c.fillStyle = '#0d2b22'; rr(c, 356, 478, 60, 18, 3); c.fill();
    c.fillStyle = '#7dffc8'; c.font = 'bold 14px monospace'; c.textAlign = 'center';
    c.fillText((s.keypadEntry || '····').padEnd(4, '·'), 386, 492);
    for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
      c.fillStyle = '#2b3a4d'; rr(c, 356 + col * 21, 502 + r * 17, 17, 13, 3); c.fill();
      c.fillStyle = '#cfe0f2'; c.font = '10px monospace'; c.fillText(String(r * 3 + col + 1), 364 + col * 21, 512 + r * 17);
    }
  }
}
function drawBooks(c) {
  c.fillStyle = '#3a2812'; rr(c, 470, 238, 220, 334, 5); c.fill();
  const cols = ['#7a3b3b', '#2e5d6b', '#6b5a2e', '#44557a', '#5d3a5e', '#2e6b4a', '#8a5a2e', '#54423a'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 262 + shelf * 104;
    c.fillStyle = '#241708'; c.fillRect(482, y, 196, 88);
    let x = 488;
    for (let i = 0; x < 656; i++) {
      const w = 16 + ((i * 13 + shelf * 7) % 12), h = 62 + ((i * 17) % 20);
      c.fillStyle = cols[(i + shelf * 3) % cols.length];
      if (shelf === 1 && i === 4) { c.save(); c.translate(x + 8, y + 88); c.rotate(-0.16); c.fillRect(-8, -h, w, h); c.restore(); }
      else c.fillRect(x, y + 88 - h, w, h);
      c.fillStyle = 'rgba(255,235,190,.55)'; c.fillRect(x + 2, y + 88 - h + 8, w - 4, 2);
      x += w + 3;
    }
    c.fillStyle = '#54381f'; c.fillRect(478, y + 88, 204, 10);
  }
}
function drawCabinet(c, s) {
  c.fillStyle = grad(c, 0, 206, 0, 572, [[0, '#4d3a24'], [1, '#33240f']]); rr(c, 722, 206, 188, 366, 7); c.fill();
  c.fillStyle = '#16222f'; rr(c, 738, 224, 156, 300, 5); c.fill();
  // shelves with jars and the fuse
  for (let i = 0; i < 3; i++) {
    const y = 316 + i * 92;
    c.fillStyle = '#3a2c18'; c.fillRect(738, y, 156, 8);
    for (let j = 0; j < 3; j++) {
      const x = 756 + j * 48;
      c.fillStyle = ['rgba(150,190,220,.5)', 'rgba(220,180,120,.5)', 'rgba(160,220,180,.45)'][(i + j) % 3];
      rr(c, x, y - 44, 32, 44, 6); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 5, y - 40, 5, 34);
    }
  }
  if (!s.inventory.includes('fuse')) {
    c.save(); c.translate(816, 492);
    c.fillStyle = '#c9d4e0'; rr(c, -26, -9, 52, 18, 9); c.fill();
    c.fillStyle = '#e8a13a'; rr(c, -12, -9, 24, 18, 4); c.fill();
    c.fillStyle = '#5a6a7a'; c.fillRect(-30, -5, 6, 10); c.fillRect(24, -5, 6, 10);
    c.restore();
    c.fillStyle = '#ffe2ae'; c.font = '600 13px Georgia'; c.textAlign = 'center'; c.fillText('a fuse', 816, 522);
  }
  if (!s.cabinetOpen) {
    const gl = c.createLinearGradient(738, 224, 894, 524);
    gl.addColorStop(0, 'rgba(200,225,255,.20)'); gl.addColorStop(0.45, 'rgba(200,225,255,.04)'); gl.addColorStop(0.6, 'rgba(200,225,255,.16)'); gl.addColorStop(1, 'rgba(200,225,255,.03)');
    c.fillStyle = gl; rr(c, 738, 224, 156, 300, 5); c.fill();
    c.strokeStyle = '#6d5126'; c.lineWidth = 5; rr(c, 738, 224, 156, 300, 5); c.stroke();
    c.fillStyle = '#c9a45c'; c.beginPath(); c.arc(872, 386, 11, 0, 7); c.fill();
    c.fillStyle = '#3a2c12'; c.beginPath(); c.arc(872, 383, 4, 0, 7); c.fill(); c.fillRect(870, 383, 4, 9);
  } else {
    c.strokeStyle = 'rgba(160,200,235,.5)'; c.lineWidth = 4; rr(c, 738, 224, 156, 300, 5); c.stroke();
    c.fillStyle = '#9fe8c4'; c.font = '600 14px Georgia'; c.textAlign = 'center'; c.fillText('cabinet open', 816, 218);
  }
  c.fillStyle = '#241708'; c.fillRect(738, 540, 156, 32);
}
function drawFuseBox(c, s, t) {
  c.fillStyle = '#2b3542'; rr(c, 928, 292, 66, 112, 7); c.fill();
  c.strokeStyle = '#55677c'; c.lineWidth = 3; rr(c, 928, 292, 66, 112, 7); c.stroke();
  c.fillStyle = '#e8c56a'; c.beginPath(); c.moveTo(966, 306); c.lineTo(950, 338); c.lineTo(962, 338); c.lineTo(954, 364); c.lineTo(976, 330); c.lineTo(963, 330); c.closePath(); c.fill();
  c.fillStyle = s.powerOn ? '#7dffc8' : '#5a3b3b';
  c.beginPath(); c.arc(961, 384, 8, 0, 7); c.fill();
  if (s.powerOn) { c.fillStyle = `rgba(125,255,200,${0.25 + Math.sin(t * 4) * 0.1})`; c.beginPath(); c.arc(961, 384, 16, 0, 7); c.fill(); }
  c.fillStyle = '#93a7c4'; c.font = '12px Georgia'; c.textAlign = 'center'; c.fillText(s.powerOn ? 'power on' : 'no power', 961, 422);
}
function drawDoor(c, s, t) {
  const open = s.escaped;
  c.fillStyle = '#101a2c'; rr(c, 1010, 98, 216, 490, 8); c.fill();
  if (open) {
    const g = grad(c, 0, 104, 0, 582, [[0, '#ffe9bb'], [1, '#e8a13a']]);
    c.fillStyle = g; rr(c, 1022, 110, 192, 472, 6); c.fill();
    c.fillStyle = 'rgba(90,50,10,.85)'; c.font = 'bold 30px Georgia'; c.textAlign = 'center';
    c.fillText('FREEDOM', 1118, 320);
    return;
  }
  c.fillStyle = grad(c, 1016, 0, 1220, 0, [[0, '#5d3f22'], [0.5, '#75522e'], [1, '#4a3018']]);
  rr(c, 1016, 104, 204, 478, 6); c.fill();
  c.strokeStyle = 'rgba(30,18,6,.7)'; c.lineWidth = 3;
  rr(c, 1036, 128, 164, 150, 5); c.stroke(); rr(c, 1036, 408, 164, 146, 5); c.stroke();
  c.strokeStyle = 'rgba(255,220,170,.12)'; c.lineWidth = 2;
  for (let x = 1052; x < 1200; x += 34) { c.beginPath(); c.moveTo(x, 112); c.lineTo(x, 574); c.stroke(); }
  // dial lock plate
  c.fillStyle = '#1b2635'; rr(c, 1044, 292, 148, 104, 10); c.fill();
  c.strokeStyle = s.powerOn ? '#7dffc8' : '#55677c'; c.lineWidth = 2.5; rr(c, 1044, 292, 148, 104, 10); c.stroke();
  for (let i = 0; i < 3; i++) {
    const cx = 1076 + i * 42, cy = 336;
    c.fillStyle = '#2b3a4d'; c.beginPath(); c.arc(cx, cy, 19, 0, 7); c.fill();
    c.strokeStyle = '#8fa8c4'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 19, 0, 7); c.stroke();
    drawSymbol(c, DIAL_SYMBOLS[s.dials[i]], cx, cy, 15, s.powerOn ? '#ffe2ae' : '#7c8ea6');
    c.fillStyle = '#93a7c4'; c.font = '13px Georgia'; c.textAlign = 'center'; c.fillText('▲', cx, 312); c.fillText('▼', cx, 376);
  }
  c.fillStyle = s.powerOn ? '#7dffc8' : '#e8a0a0'; c.font = '600 13px Georgia'; c.textAlign = 'center';
  c.fillText(s.powerOn ? 'dial lock awake' : 'dial lock dead', 1118, 284);
  // handle + keyhole
  c.fillStyle = '#c9a45c'; c.beginPath(); c.arc(1186, 352, 10, 0, 7); c.fill();
  c.fillRect(1186, 348, 26, 8);
  c.fillStyle = '#8fa8c4'; c.font = 'italic 13px Georgia'; c.fillText('three symbols, in order', 1118, 606);
}
function drawRug(c) {
  c.save(); c.translate(590, 599);
  c.fillStyle = '#5e2f35'; c.beginPath(); c.ellipse(0, 0, 262, 34, 0, 0, 7); c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 246, 28, 0, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(201,164,92,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 216, 22, 0, 0, 7); c.stroke();
  drawSymbol(c, 'moon', -150, 0, 17, '#e9dfc8');
  drawSymbol(c, 'wave', 0, 0, 24, '#7fb2d9');
  drawSymbol(c, 'star', 150, 0, 17, '#ffd98a');
  c.restore();
}

export const INV_SLOTS = [0, 1, 2].map(i => ({ x: 34 + i * 76, y: 652, w: 64, h: 56 }));
export const HINT_BTN = { x: 1112, y: 656, w: 134, h: 44 };
const ITEM_NAMES = { 'brass-key': 'Brass key', fuse: 'Fuse', note: 'Note' };

function drawHud(c, s, t) {
  c.fillStyle = 'rgba(8,12,20,.92)'; c.fillRect(0, 640, W, 80);
  c.fillStyle = '#c9a45c'; c.fillRect(0, 640, W, 2);
  c.fillStyle = '#93a7c4'; c.font = '600 12px Georgia'; c.textAlign = 'left'; c.fillText('INVENTORY', 34, 650);
  INV_SLOTS.forEach((slot, i) => {
    const item = s.inventory[i];
    c.fillStyle = item && s.selected === item ? '#3d5a3a' : '#1b2635';
    rr(c, slot.x, slot.y, slot.w, slot.h, 9); c.fill();
    c.strokeStyle = item && s.selected === item ? '#9fe8c4' : '#3d4f68'; c.lineWidth = 2; rr(c, slot.x, slot.y, slot.w, slot.h, 9); c.stroke();
    if (item === 'brass-key') drawSymbol(c, 'key', slot.x + 32, slot.y + 24, 20, '#e8c56a');
    else if (item === 'fuse') { c.fillStyle = '#c9d4e0'; rr(c, slot.x + 12, slot.y + 16, 40, 15, 7); c.fill(); c.fillStyle = '#e8a13a'; rr(c, slot.x + 24, slot.y + 16, 16, 15, 3); c.fill(); }
    else if (item === 'note') { c.fillStyle = '#e8e0c8'; c.fillRect(slot.x + 18, slot.y + 8, 28, 34); c.fillStyle = '#8a7a55'; for (let k = 0; k < 3; k++) c.fillRect(slot.x + 23, slot.y + 16 + k * 8, 18, 2); }
    if (item) { c.fillStyle = '#e9dfc8'; c.font = '12px Georgia'; c.textAlign = 'center'; c.fillText(ITEM_NAMES[item], slot.x + 32, slot.y + 50); }
  });
  // message
  c.fillStyle = '#e9dfc8'; c.font = '17px Georgia'; c.textAlign = 'left';
  wrapText(c, s.message, 292, 672, 640, 21, 2);
  // timer + hint button (hint glows after 45s without progress)
  const secs = Math.floor(((s.escapedAt || Date.now()) - s.startedAt) / 1000);
  c.fillStyle = '#93a7c4'; c.font = '600 16px monospace'; c.textAlign = 'right';
  c.fillText(`${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`, 1096, 672);
  c.font = '12px Georgia'; c.fillText(`${s.moves} moves`, 1096, 692);
  const stalled = !s.escaped && Date.now() - s.lastProgressAt > 45000;
  c.fillStyle = stalled ? `rgba(90,70,20,${0.8 + Math.sin(t * 5) * 0.2})` : '#24344a';
  rr(c, HINT_BTN.x, HINT_BTN.y, HINT_BTN.w, HINT_BTN.h, 10); c.fill();
  c.strokeStyle = stalled ? '#ffd98a' : '#3d4f68'; c.lineWidth = 2; rr(c, HINT_BTN.x, HINT_BTN.y, HINT_BTN.w, HINT_BTN.h, 10); c.stroke();
  c.fillStyle = '#ffe2ae'; c.font = '600 17px Georgia'; c.textAlign = 'center';
  c.fillText(stalled ? '💡 Hint?' : 'Hint', HINT_BTN.x + HINT_BTN.w / 2, HINT_BTN.y + 28);
}
function wrapText(c, text, x, y, maxW, lh, maxLines) {
  const words = text.split(' '); let line = '', lines = 0;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) { c.fillText(line, x, y + lines * lh); lines++; line = ''; if (lines >= maxLines) return; }
    line += w + ' ';
  }
  if (line && lines < maxLines) c.fillText(line.trim(), x, y + lines * lh);
}

// ---- overlays -------------------------------------------------------------
export const KEYPAD_KEYS = [];
for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++)
  KEYPAD_KEYS.push({ label: ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'][r * 3 + col], x: 520 + col * 84, y: 318 + r * 66, w: 72, h: 54 });
export const DIAL_BTNS = [0, 1, 2].map(i => ({ i, x: 472 + i * 122, y: 300, w: 104, h: 150 }));
export const CLOSE_BTN = { x: 828, y: 168, w: 40, h: 40 };

function panel(c, title) {
  c.fillStyle = 'rgba(4,7,13,.72)'; c.fillRect(0, 0, W, H);
  c.fillStyle = grad(c, 0, 150, 0, 600, [[0, '#22314a'], [1, '#16222f']]);
  rr(c, 400, 150, 480, 440, 16); c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 2.5; rr(c, 400, 150, 480, 440, 16); c.stroke();
  c.fillStyle = '#e9dfc8'; c.font = '600 26px Georgia'; c.textAlign = 'center'; c.fillText(title, 640, 196);
  c.fillStyle = '#5a3b3b'; rr(c, CLOSE_BTN.x, CLOSE_BTN.y, 40, 40, 10); c.fill();
  c.fillStyle = '#f3d9cf'; c.font = 'bold 20px Georgia'; c.fillText('✕', CLOSE_BTN.x + 20, CLOSE_BTN.y + 28);
}
const READINGS = {
  plaque: ['The Founding Plaque', ['“THE ARCHIVE — EST. 19…”', 'Someone has scratched out the', 'last two digits of the year.', '', 'The archivist loved this plaque.', 'Its digits open more than pride.']],
  clock: ['The Stopped Clock', ['The hands froze at 7:42 —', 'the minute the power died,', 'years ago. Nobody rewound it.', '', 'Forty-two. The room remembers.']],
  book: ['A Margin Note', ['In a borrowed hand:', '“Plaque first, then the clock —', 'four digits, in that order,', 'and the desk gives up its key.”']],
  note: ['The Archivist’s Note', ['“If the dials are dead, feed', 'the fuse box first.', 'Then trust the rug:', 'it has always read left to right.”']],
  painting: ['“What the Tide Keeps”', ['A moon, a wave, a star —', 'painted in that order,', 'like the rug below it.', 'The room repeats itself.']],
  window: ['The Window', ['Moonlight, rooftops, and a', 'long drop. The glass is old', 'and honest: no way out here.', '', 'The door, then. Always the door.']],
  rug: ['The Patterned Rug', ['Woven in gold thread,', 'left to right:', '', 'moon · wave · star']],
};
function drawOverlay(c, s, t) {
  if (s.overlay === 'keypad') {
    panel(c, 'Desk Drawer — Keypad Lock');
    c.fillStyle = '#0d2b22'; rr(c, 520, 224, 240, 62, 10); c.fill();
    c.strokeStyle = '#2e7d5b'; c.lineWidth = 2; rr(c, 520, 224, 240, 62, 10); c.stroke();
    c.fillStyle = '#7dffc8'; c.font = 'bold 42px monospace'; c.textAlign = 'center';
    c.fillText((s.keypadEntry + '····').slice(0, 4).split('').join(' '), 640, 268);
    c.fillStyle = '#93a7c4'; c.font = 'italic 15px Georgia';
    c.fillText('four digits — plaque, then clock', 640, 306);
    for (const k of KEYPAD_KEYS) {
      c.fillStyle = k.label === '⏎' ? '#2e7d5b' : k.label === 'C' ? '#5a3b3b' : '#2b3a4d';
      rr(c, k.x, k.y, k.w, k.h, 10); c.fill();
      c.fillStyle = '#e9f2ff'; c.font = 'bold 24px Georgia'; c.fillText(k.label, k.x + k.w / 2, k.y + 36);
    }
  } else if (s.overlay === 'dials') {
    panel(c, 'Archive Door — Symbol Dials');
    c.fillStyle = '#93a7c4'; c.font = 'italic 16px Georgia'; c.textAlign = 'center';
    c.fillText(s.powerOn ? 'click a dial to turn it · the rug reads left to right' : 'the dials are dead — no power', 640, 232);
    for (const b of DIAL_BTNS) {
      c.fillStyle = '#1b2635'; rr(c, b.x, b.y, b.w, b.h, 14); c.fill();
      c.strokeStyle = s.powerOn ? '#c9a45c' : '#3d4f68'; c.lineWidth = 2.5; rr(c, b.x, b.y, b.w, b.h, 14); c.stroke();
      c.fillStyle = '#93a7c4'; c.font = '20px Georgia'; c.fillText('▲', b.x + 52, b.y + 34); c.fillText('▼', b.x + 52, b.y + 136);
      c.fillStyle = '#2b3a4d'; c.beginPath(); c.arc(b.x + 52, b.y + 76, 36, 0, 7); c.fill();
      drawSymbol(c, DIAL_SYMBOLS[s.dials[b.i]], b.x + 52, b.y + 76, 28, s.powerOn ? '#ffe2ae' : '#7c8ea6');
      c.fillStyle = '#e9dfc8'; c.font = '15px Georgia'; c.fillText(DIAL_SYMBOLS[s.dials[b.i]], b.x + 52, b.y + 176);
    }
    c.fillStyle = '#93a7c4'; c.font = '15px Georgia';
    c.fillText('set all three and the bolt should sing', 640, 540);
  } else if (READINGS[s.overlay]) {
    const [title, lines] = READINGS[s.overlay];
    panel(c, title);
    c.fillStyle = '#e8e0c8'; rr(c, 470, 240, 340, 290, 6); c.fill();
    c.fillStyle = '#3a3428'; c.font = '19px Georgia'; c.textAlign = 'center';
    lines.forEach((ln, i) => c.fillText(ln, 640, 300 + i * 34));
    if (s.overlay === 'rug') {
      drawSymbol(c, 'moon', 540, 470, 24, '#8a6a35');
      drawSymbol(c, 'wave', 640, 470, 34, '#2e5d6b');
      drawSymbol(c, 'star', 740, 470, 24, '#b8860b');
    }
  }
}
function drawEscaped(c, s, t) {
  c.fillStyle = 'rgba(20,14,4,.45)'; c.fillRect(0, 0, W, 640);
  c.textAlign = 'center';
  c.fillStyle = '#ffe9bb'; c.font = 'bold 64px Georgia';
  c.fillText('YOU ESCAPED', 500, 300);
  const secs = Math.floor((s.escapedAt - s.startedAt) / 1000);
  c.font = '22px Georgia'; c.fillStyle = '#e9dfc8';
  c.fillText(`out in ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} · ${s.moves} moves · ${s.hintsUsed} hints`, 500, 348);
  c.font = 'italic 18px Georgia'; c.fillStyle = '#cbbd97';
  c.fillText('the archive keeps its secrets; you keep the moonlight.', 500, 384);
  c.fillStyle = '#2e7d5b'; rr(c, 410, 420, 180, 52, 12); c.fill();
  c.fillStyle = '#eafff2'; c.font = '600 20px Georgia'; c.fillText('Play again', 500, 453);
}
export const AGAIN_BTN = { x: 410, y: 420, w: 180, h: 52 };
