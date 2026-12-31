// The beach: a 2400 x 1000 world, drawn in three depths so the view has
// parallax when the camera moves. Our umbrella and the cook station are in the middle.
import { TAU, at, box, clamp, hop, lerp, line, oval, shape } from './draw.js';
import { dishes, items } from './food.js';
import { flames, steam } from './cook.js';
import { drawSight } from './landmarks.js';

export const WORLD = { w: 2400, h: 1000 };
export const STATION = { x: 1230, y: 838 };
const HORIZON = 430;
const TABLE_Y = 846;

/** Where each dish stands on the two tables. */
export function tableSpots(ids) {
  const half = Math.ceil(ids.length / 2);
  const gap = 476 / Math.max(1, half - 1); // each table holds its dishes on 476 units
  return ids.map((id, i) => ({ id, x: i < half ? 440 + i * gap : 1478 + (i - half) * gap, y: TABLE_Y, i }));
}

const wave = (T, speed, phase = 0) => Math.sin(T * speed + phase);

// ---------- people ----------
const SKIN = ['#8D5524', '#C68642', '#E0AC69', '#F1C27D', '#6B4226'];

function limb(c, x, y, a, len1, b, len2, w, color) {
  const ex = x + Math.sin(a) * len1, ey = y + Math.cos(a) * len1;
  const hx = ex + Math.sin(b) * len2, hy = ey + Math.cos(b) * len2;
  line(c, [[x, y], [ex, ey], [hx, hy]], w, color);
  return [hx, hy];
}

/** A person about 200 tall with feet on 0,0. Angles: 0 hangs down, positive swings right. */
function person(c, { skin = 1, top = '#EF476F', bottom = '#118AB2', hair = '#2B2320', long = false, hat, arms = [[-0.3, -0.2], [0.3, 0.2]], legs = [[-0.1, -0.05], [0.1, 0.05]], lean = 0, face = true }) {
  const s = SKIN[skin];
  let hands;
  legs.forEach(([a, b]) => limb(c, Math.sin(a) * 14, -92, a, 46, b, 44, 14, s));
  at(c, 0, -92, () => {
    if (long) shape(c, 'M-22-104C-28-74-26-60-18-54H18C26-60 28-74 22-104Z', hair);
    hands = [limb(c, -20, -62, arms[0][0], 32, arms[0][1], 30, 11, s)];
    box(c, -21, -72, 42, 60, 14, top);
    shape(c, 'M-22-18H22L26 18H4L0 4L-4 18H-26Z', bottom);
    box(c, -6, -84, 12, 16, 4, s);
    oval(c, 0, -98, 19, 21, s);
    shape(c, 'M-21-98C-24-128 24-128 21-98C14-108-8-112-21-98Z', hair);
    if (face) { oval(c, -6, -96, 2.2, 2.8, '#2B2320'); oval(c, 7, -96, 2.2, 2.8, '#2B2320'); c.beginPath(); c.arc(0.5, -91, 5, 0.3, 2.8); c.strokeStyle = '#2B2320'; c.lineWidth = 2; c.stroke(); }
    if (hat === 'chef') { box(c, -18, -126, 36, 14, 3, '#fff'); oval(c, -12, -130, 12, 11, '#fff'); oval(c, 12, -130, 12, 11, '#fff'); oval(c, 0, -135, 13, 12, '#fff'); }
    if (hat === 'sun') { oval(c, 0, -110, 38, 8, '#F2D08A'); shape(c, 'M-20-111C-18-136 18-136 20-111Z', '#F7DFA6'); shape(c, 'M-20-114H20L20-110H-20Z', '#EF476F'); }
    hands.push(limb(c, 20, -62, arms[1][0], 32, arms[1][1], 30, 11, s));
  }, { r: lean });
  return hands;
}

const shadow = (c, x, y, w) => oval(c, x, y, w, w * 0.16, '#B98A4A44');

// ---------- far away ----------
function cloud(c, x, y, s) {
  at(c, x, y, () => {
    [[-58, 4, 34, 22], [-22, -12, 40, 32], [24, -8, 44, 34], [64, 6, 32, 21]].forEach(([a, b, rx, ry]) => oval(c, a, b, rx, ry, '#ffffff'));
    box(c, -88, 6, 180, 20, 10, '#ffffff');
  }, { sx: s });
}

function sky(c, T) {
  const g = c.createLinearGradient(0, -200, 0, HORIZON);
  g.addColorStop(0, '#5CC3F0'); g.addColorStop(0.6, '#A9E2F5'); g.addColorStop(1, '#FFF0CF');
  c.fillStyle = g; c.fillRect(-1200, -1200, 4800, 3000);
  at(c, 1425, 140, () => {
    const glow = c.createRadialGradient(0, 0, 60, 0, 0, 230);
    glow.addColorStop(0, '#FFF3B0aa'); glow.addColorStop(1, '#FFF3B000');
    oval(c, 0, 0, 230, 230, glow);
    for (let i = 0; i < 14; i++) at(c, 0, 0, () => shape(c, 'M-9-82L0-128L9-82Z', '#FFD95A'), { r: (i / 14) * TAU + T * 0.07 });
    oval(c, 0, 0, 74, 74, '#FFC93C'); oval(c, -12, -14, 50, 48, '#FFDB6E');
  });
  [[200, 120, 1.1, 9], [760, 70, 0.75, 6], [1250, 190, 0.6, 5], [1900, 90, 1.2, 8], [2350, 210, 0.8, 7]].forEach(([x, y, s, v]) => cloud(c, ((x + T * v + 300) % 3000) - 300, y, s));
  for (let i = 0; i < 6; i++) {
    const x = ((i * 460 + T * (26 + i * 3)) % 3000) - 300, y = 210 + (i * 67) % 150 + wave(T, 0.9, i) * 12, f = wave(T, 7, i) * 9;
    c.beginPath(); c.moveTo(x - 20, y - f); c.quadraticCurveTo(x - 9, y - 9, x, y); c.quadraticCurveTo(x + 9, y - 9, x + 20, y - f);
    c.strokeStyle = '#4C6472'; c.lineWidth = 3.5; c.lineCap = 'round'; c.stroke();
  }
  // Hot air balloon
  at(c, 1790 + wave(T, 0.08) * 80, 262 + wave(T, 0.4) * 10, () => {
    oval(c, 0, 0, 34, 38, '#EF476F'); oval(c, 0, 0, 20, 38, '#FFC93C'); oval(c, 0, 0, 7, 38, '#EF476F');
    line(c, [[-16, 34], [-8, 54]], 1.5, '#7A5230'); line(c, [[16, 34], [8, 54]], 1.5, '#7A5230'); box(c, -9, 53, 18, 13, 3, '#A9713D');
  });
}

// ---------- the sea ----------
function sailboat(c, x, y, s, T, i, colors) {
  at(c, x, y + wave(T, 1.3, i) * 4, () => {
    shape(c, 'M-4-14L-4-150L-68-22Z', colors[0]); shape(c, 'M4-14L4-134L58-26Z', colors[1]);
    shape(c, 'M-34-80L-4-96V-70L-48-54Z', colors[2]);
    line(c, [[0, 0], [0, -158]], 5, '#7A5230');
    shape(c, 'M-72-14H76L54 14H-52Z', '#ffffff'); shape(c, 'M-66-6H70L65 0H-61Z', colors[2]);
    shape(c, 'M-78 14C-40 8 40 8 78 14L60 20H-60Z', '#ffffff88');
  }, { sx: s, r: wave(T, 1.1, i) * 0.035 });
}

function yacht(c, x, y, s, T) {
  at(c, x, y + wave(T, 0.9) * 3, () => {
    shape(c, 'M-150-30H190C176 2 150 18 130 18H-134C-146 6-150-10-150-30Z', '#ffffff');
    shape(c, 'M-149-16H181L170-4H-147Z', '#17415E');
    shape(c, 'M-110-30L-96-66H64L104-30Z', '#F3F8FB'); shape(c, 'M-86-58H58L80-40H-93Z', '#3B86AE');
    shape(c, 'M-70-66L-58-94H24L46-66Z', '#ffffff'); shape(c, 'M-52-88H18L32-72H-58Z', '#3B86AE');
    line(c, [[-20, -94], [-20, -124]], 4, '#93A6B3'); shape(c, 'M-20-124L8-117L-20-109Z', '#EF476F');
    // Party on deck
    [[-128, 0], [120, 1.4], [142, 2.6]].forEach(([px, ph], i) => { const up = Math.abs(wave(T, 4, ph)) * 4; oval(c, px, -58 - up, 6, 6.5, SKIN[i]); box(c, px - 6, -51 - up, 12, 22 + up, 4, ['#FFC93C', '#EF476F', '#43AA8B'][i]); });
    shape(c, 'M-170 16C-80 4 120 4 206 16L170 26H-150Z', '#ffffff99');
  }, { sx: s });
}

function speedboat(c, T) {
  const k = (T * 0.05) % 1, x = lerp(-300, 2900, k), y = 520;
  at(c, x, y - Math.abs(wave(T, 5)) * 5, () => {
    shape(c, 'M-60 8C-150 2-250 8-330 14C-240 20-140 22-54 16Z', '#ffffffaa');
    for (let i = 0; i < 6; i++) { const d = (T * 1.8 + i / 6) % 1; oval(c, -60 - d * 70, 6 - Math.sin(d * Math.PI) * 28, 6 * (1 - d), 6 * (1 - d), '#ffffff'); }
    shape(c, 'M-62-12H20C46-12 66-8 82-2C64 12 40 16 10 16H-56Z', '#EF476F'); shape(c, 'M-62-4H76L70 2H-60Z', '#ffffff'); shape(c, 'M0-12L12-30H18L30-12Z', '#A9DDF0');
    oval(c, -16, -34, 8, 9, SKIN[2]); box(c, -24, -26, 16, 16, 5, '#118AB2');
  }, { r: -0.05 });
}

function openWater(c, T) {
  const g = c.createLinearGradient(0, HORIZON, 0, 720);
  g.addColorStop(0, '#1F8FC4'); g.addColorStop(0.45, '#2FB6D3'); g.addColorStop(1, '#8FE3DF');
  c.fillStyle = g; c.fillRect(-1200, HORIZON, 4800, 2400);
  // Sunlight on the water
  for (let i = 0; i < 26; i++) { const y = HORIZON + 6 + i * 6, w = (16 + i * 2.4) * (0.6 + 0.4 * wave(T, 2.4, i * 1.9)); box(c, 1425 - w + wave(T, 1.2, i) * 12, y, w * 2, 2.6, 1.3, '#FFF3C488'); }
  // Swell
  for (let row = 0; row < 7; row++) {
    const y = 452 + row * row * 3.6 + row * 8, gap = 120 + row * 26, len = 24 + row * 8, drift = (T * (6 + row * 3)) % gap;
    c.beginPath();
    for (let x = -300 + drift + (row % 2) * gap * 0.5; x < 2700; x += gap) { const yy = y + wave(T, 1.5, x * 0.01 + row) * 3; c.moveTo(x - len, yy); c.quadraticCurveTo(x, yy - 5 - row, x + len, yy); }
    c.strokeStyle = '#ffffff70'; c.lineWidth = 1.6 + row * 0.35; c.lineCap = 'round'; c.stroke();
  }
}

function sea(c, T) {
  // Island behind the waterline
  shape(c, 'M1780 440C1830 392 1890 372 1950 384C2010 360 2090 392 2140 440Z', '#7DBE8A'); shape(c, 'M1760 440C1860 424 2060 424 2160 440Z', '#F0D9A0');
  [[1880, 1], [1925, 0.8], [2050, 0.9]].forEach(([x, s], i) => palm(c, x, 392, 0.24 * s, T, i));
  shape(c, 'M120 440C170 404 250 398 330 440Z', '#8FB9C9');
  // Lighthouse
  shape(c, 'M212 412L218 330H242L248 412Z', '#fff'); shape(c, 'M216 356H244L245 374H215Z', '#EF476F'); box(c, 216, 318, 28, 14, 3, '#FFC93C'); shape(c, 'M212 318L230 302L248 318Z', '#EF476F');

  openWater(c, T);
  sailboat(c, 520 + wave(T, 0.05) * 60, 470, 0.62, T, 1, ['#FFFDF6', '#FFE3A6', '#FF8C42']);
  sailboat(c, 1130 + wave(T, 0.06, 2) * 70, 482, 0.78, T, 2, ['#ffffff', '#FFD5DC', '#EF476F']);
  yacht(c, 1500 + wave(T, 0.05, 1) * 80, 500, 0.72, T);
  sailboat(c, 2110 + wave(T, 0.05, 4) * 50, 480, 0.7, T, 5, ['#FFFDF6', '#CBEFE3', '#43AA8B']);
  speedboat(c, T);
  // Dolphins
  const d = (T / 9) % 1;
  if (d < 0.22) for (const lag of [0, 0.05]) {
    const k = clamp((d - lag) / 0.16); if (k <= 0 || k >= 1) continue;
    at(c, 850 + lag * 700 + k * 130, 545 - Math.sin(k * Math.PI) * 62, () => { shape(c, 'M-40 6C-24-18 14-22 40 2C20 4 0 12-24 10L-46 20L-42 8L-54-2Z', '#4F7E9B'); shape(c, 'M-4-14L-12-30L10-15Z', '#41708D'); shape(c, 'M34 2C16 4 2 10-18 9C0 14 22 10 34 2Z', '#D5E8F0'); }, { r: lerp(-0.8, 0.8, k) });
  }
  // Swimmers and a paddleboarder
  [[660, 566, 0], [990, 580, 2], [1700, 572, 4], [1410, 590, 1]].forEach(([x, y, i]) => {
    const b = wave(T, 1.6, i) * 4;
    if (i === 2) { oval(c, x, y + b + 5, 27, 9, '#FFC93C'); oval(c, x, y + b + 3, 17, 5, '#2FB6D3'); }
    limb(c, x + 6, y + b, Math.PI - 0.5 + wave(T, 3, i) * 0.5, 16, Math.PI - 0.2 + wave(T, 3, i) * 0.6, 14, 6, SKIN[i % 5]);
    oval(c, x, y - 11 + b, 10, 11, SKIN[i % 5]); shape(c, `M${x - 11} ${Math.round(y - 12 + b)}a11 11 0 0 1 22 0z`, i % 2 ? '#2B2320' : '#8A4B2A');
    oval(c, x, y + b + 3, 22, 4, '#ffffff77');
  });
  at(c, 1890 + wave(T, 0.12) * 120, 560 + wave(T, 1.2) * 3, () => {
    oval(c, 0, 2, 70, 8, '#FFF1CF'); oval(c, 0, 0, 62, 5, '#FF8C42');
    const s = wave(T, 1.4) * 0.25;
    person(c, { skin: 2, top: '#43AA8B', bottom: '#22303C', arms: [[0.6 + s, 0.9], [0.9 + s, 0.4]] });
    line(c, [[62 + s * 40, -120], [40 - s * 60, 20]], 5, '#7A5230');
  }, { sx: 0.48 });
}

// ---------- on the sand ----------
function palm(c, x, y, s, T, i = 0) {
  at(c, x, y, () => {
    const sway = wave(T, 0.8, i) * 10;
    c.beginPath(); c.moveTo(-16, 0); c.quadraticCurveTo(10, -170, 40 + sway, -330); c.lineTo(56 + sway, -326); c.quadraticCurveTo(34, -160, 18, 0); c.closePath(); c.fillStyle = '#B07B45'; c.fill();
    for (let k = 1; k < 9; k++) { const q = k / 9; line(c, [[-13 + q * q * (54 + sway), -q * 325], [15 + q * q * (38 + sway), -q * 325 + 6]], 3, '#8E5F31'); }
    at(c, 48 + sway, -330, () => {
      [-2.75, -2.2, -1.55, -0.9, -0.3, 0.2, 2.95].forEach((a, k) => at(c, 0, 0, () => { shape(c, 'M0 0C50-34 120-30 168 22C120 4 60 4 0 10Z', k % 2 ? '#3FA05A' : '#55BA6A'); shape(c, 'M8 0C60-16 110-10 150 12', null, '#2F8347', 3); }, { r: a + wave(T, 1.1, i + k) * 0.05, sx: 1, sy: Math.cos(a) < 0 ? -1 : 1 }));
      oval(c, -8, 12, 11, 12, '#7A4A28'); oval(c, 12, 14, 11, 12, '#8E5A33');
    });
  }, { sx: s });
}

function umbrella(c, x, y, s, T, a, b, { r = 0.08 } = {}) {
  at(c, x, y, () => {
    line(c, [[0, 0], [0, -300]], 9, '#F4F1EA');
    const f = wave(T, 1.7, x) * 3;
    shape(c, 'M-180-226C-160-340-60-372 0-372C60-372 160-340 180-226C150-240 120-240 108-226C84-240 50-240 36-226C16-238-16-238-36-226C-50-240-84-240-108-226C-120-240-150-240-180-226Z', a);
    shape(c, 'M-108-226C-100-320-50-366 0-372C-22-350-36-300-36-226C-50-240-84-240-108-226Z', b);
    shape(c, 'M108-226C100-320 50-366 0-372C22-350 36-300 36-226C50-240 84-240 108-226Z', b);
    for (let i = 0; i < 11; i++) oval(c, -160 + i * 32, -222 + f + Math.abs(i - 5) * 0.4, 5, 7, i % 2 ? a : b);
    oval(c, 0, -374, 8, 9, '#fff');
  }, { sx: s, r });
}

function towel(c, x, y, w, a, b) {
  at(c, x, y, () => { shape(c, `M${-w} 16L${-w + 26}-16H${w}L${w - 26} 16Z`, a); for (let i = 0; i < 4; i++) { const q = -w + 24 + (i * (2 * w - 50)) / 4; shape(c, `M${q | 0} 16L${(q | 0) + 26}-16H${(q | 0) + 42}L${(q | 0) + 16} 16Z`, b); } });
}

function chair(c, x, y, s, color) {
  at(c, x, y, () => { line(c, [[-46, 0], [30, -62]], 7, '#A9713D'); line(c, [[40, 0], [-20, -58]], 7, '#A9713D'); shape(c, 'M-62-112C-48-60-28-46 34-48L38-60C-14-58-34-72-48-116Z', color); }, { sx: s });
}

function table(c, x, w) {
  shadow(c, x + w / 2, 925, w * 0.55);
  [x + 26, x + w - 26].forEach(q => { line(c, [[q - 14, 924], [q + 6, 858]], 10, '#9C6A38'); line(c, [[q + 14, 924], [q - 6, 858]], 10, '#B07B45'); });
  box(c, x, 844, w, 16, 5, '#C98F50');
  const n = Math.round(w / 34);
  for (let i = 0; i < n; i++) at(c, x + (i * w) / n, 846, () => shape(c, 'M0 0H34.5V24C26 33 8 33 0 24Z', i % 2 ? '#ffffff' : '#EF6F6C'), { sx: w / n / 34, sy: 1 });
}

function station(c, T, cooking) {
  const { x, y } = STATION;
  shadow(c, x, 948, 170);
  at(c, x, y, () => {
    // Side shelf, then the grill
    [-118, 118].forEach(q => line(c, [[q, 12], [q * 1.06, 108]], 9, '#4A525C'));
    box(c, -136, 0, 272, 14, 5, '#C98F50');
    shape(c, 'M-104 14H104C100 62 60 74 0 74C-60 74-100 62-104 14Z', '#D9423E'); shape(c, 'M-92 24C-84 50-64 58-44 62', null, '#ffffff66', 6);
    box(c, -100, 6, 200, 9, 3, '#33383F');
    [-24, 0, 24].forEach(q => oval(c, q, 44, 6, 6, '#FFE3A8'));
    if (!cooking) {
      flames(c, 0, 8, 190, T, 0.9);
      line(c, [[-96, 0], [96, 0]], 5, '#59616C');
      // Skewers, mushrooms and a patty, sizzling
      [[-66, 0], [-26, 1]].forEach(([q, i]) => at(c, q, -10 - Math.abs(wave(T, 6, i)) * 3, () => { line(c, [[-34, 0], [34, 0]], 3, '#E9D2A0'); ['paneer', 'redPepper', 'mushroom', 'yellowPepper'].forEach((n, k) => at(c, -24 + k * 16, 0, z => items[n](z, 0.7), { sx: 0.5 })); }, { r: -0.12 }));
      const h = hop((T * 0.45) % 1, 84), spin = clamp((((T * 0.45) % 1) - 0.18) / 0.6);
      at(c, 46, -7 + h.y, z => items.patty(z, 0.9), { sx: 0.72 * h.sx, sy: 0.72 * h.sy, r: spin * TAU });
      steam(c, 10, -28, T, { n: 5, width: 150, size: 1.3 });
    }
  });
}

function bunting(c, T) {
  // Strung between two poles over the cookout
  const x0 = 380, x1 = 2020, top = 632;
  [x0, 1470, x1].forEach(x => line(c, [[x, 900], [x, top]], 8, '#B07B45'));
  const colors = ['#EF476F', '#FFC93C', '#43AA8B', '#118AB2', '#FF8C42'];
  for (const [a, b, sag] of [[x0, 900, 46], [1470, x1, 50]]) {
    const pt = k => [lerp(a, b, k), top + sag * 4 * k * (1 - k) + wave(T, 1.4, k * 6) * 2];
    line(c, Array.from({ length: 17 }, (_, i) => pt(i / 16)), 2.5, '#6D5B4A');
    for (let i = 0; i < 13; i++) { const [x, y] = pt((i + 0.5) / 13); at(c, x, y, () => shape(c, 'M-13 0H13L0 28Z', colors[i % 5]), { r: wave(T, 2.6, i) * 0.16 }); }
  }
}

function shore(c, T) {
  // Wet sand, then foam sliding in and out, then dry sand
  const edge = (off, amp) => { c.beginPath(); c.moveTo(-600, 2400); for (let x = -600; x <= 3000; x += 60) c.lineTo(x, 606 + off + Math.sin(x * 0.006) * 14 + Math.sin(x * 0.017 + T * 0.5) * amp); c.lineTo(3000, 2400); c.closePath(); };
  const tide = wave(T, 0.7) * 9;
  edge(0, 3); c.fillStyle = '#ffffffcc'; c.fill();
  edge(10 + tide * 0.4, 5); c.fillStyle = '#BFEDEA'; c.fill();
  edge(18 + tide, 5); c.fillStyle = '#ffffff'; c.fill();
  edge(27 + tide, 5); c.fillStyle = '#E3BF7E'; c.fill();
  edge(48, 0); const g = c.createLinearGradient(0, 640, 0, 1000); g.addColorStop(0, '#F6DDA3'); g.addColorStop(1, '#FBE9BF'); c.fillStyle = g; c.fill();
  for (let i = 0; i < 90; i++) oval(c, (i * 379) % 2400, 672 + ((i * 97) % 320), 3 + (i % 3), 1.6, i % 4 ? '#E8C987' : '#FFF6DC');
  // Starfish and shells
  [[330, 720, '#FF8C6B'], [1010, 960, '#FF8C6B'], [2100, 960, '#F7A6B8'], [1680, 700, '#F7A6B8']].forEach(([x, y, f], i) => at(c, x, y, () => { for (let k = 0; k < 5; k++) at(c, 0, 0, () => oval(c, 0, -8, 4, 9, f), { r: (k / 5) * TAU + i }); }));
}

function backBeach(c, T) {
  // Walker with a dog
  const w = (T * 0.018) % 1, wx = lerp(-200, 2600, w), st = Math.sin(T * 5);
  at(c, wx, 700, () => {
    person(c, { skin: 3, top: '#FFC93C', bottom: '#4B62B8', hat: 'sun', long: true, hair: '#7A4A28', legs: [[st * 0.42, st * 0.42 - Math.max(0, st) * 0.3], [-st * 0.42, -st * 0.42 - Math.max(0, -st) * 0.3]], arms: [[-st * 0.4, -st * 0.4 + 0.2], [0.7, 1]] });
    line(c, [[62, -116], [104, -52]], 2.5, '#D9423E');
    at(c, 120, 0, () => { [-20, -14, 14, 20].forEach((q, i) => line(c, [[q, -26], [q + Math.sin(T * 9 + i * 1.6) * 9, 0]], 7, '#B9743A')); box(c, -30, -50, 60, 28, 13, '#C98443'); oval(c, 36, -58, 15, 14, '#C98443'); box(c, 40, -58, 18, 10, 5, '#E0A868'); oval(c, 57, -56, 3.5, 3, '#2B2320'); shape(c, 'M28-68C22-62 22-48 28-46C34-50 34-62 32-70Z', '#9C6231'); oval(c, 39, -62, 2, 2.4, '#2B2320'); line(c, [[-28, -44], [-42, -58 + Math.sin(T * 14) * 6]], 6, '#C98443'); });
  }, { sx: 0.55 });

  // Sunbathers under their own umbrellas
  for (const [x, y, s, a, b, i] of [[150, 760, 0.62, '#118AB2', '#ffffff', 0], [640, 706, 0.46, '#FFC93C', '#FF8C42', 1], [1720, 712, 0.48, '#43AA8B', '#ffffff', 2], [2270, 770, 0.64, '#9B5DE5', '#FFE3A8', 3]]) {
    towel(c, x + 60 * s, y, 130 * s, i % 2 ? '#7FD1C7' : '#FF9E8A', '#ffffff99');
    umbrella(c, x - 20, y, s, T, a, b, { r: -0.1 });
    at(c, x + 80 * s, y - 6, () => {
      line(c, [[24, 0], [66, -26], [100, 0]], 14, SKIN[(i + 1) % 5]); box(c, -44, -13, 74, 24, 11, ['#EF476F', '#22303C', '#FF8C42', '#118AB2'][i]);
      line(c, [[-40, -6], [-66, -34 + wave(T, 1, i) * 3], [-84, -14]], 10, SKIN[(i + 1) % 5]); oval(c, -64, -8, 17, 17, SKIN[(i + 1) % 5]); shape(c, 'M-82-10C-84-30-46-32-47-14C-58-20-70-18-82-10Z', '#3A2A20'); box(c, -72, -12, 20, 7, 3, '#22303C');
    }, { sx: s });
  }

  // Beach ball game
  const b = (T * 0.42) % 1, there = b < 0.5 ? b * 2 : 2 - b * 2, arc = Math.sin(((b * 2) % 1) * Math.PI);
  const up = k => -(2.3 + 0.5 * k);
  at(c, 330, 800, () => person(c, { skin: 0, top: '#FF8C42', bottom: '#22303C', arms: [[0.8, 2], [1.4 + (1 - there) * 0.7, 2.4]], legs: [[-0.2, -0.1], [0.25, 0.1]] }), { sx: 0.78 });
  at(c, 620, 792, () => person(c, { skin: 3, top: '#9B5DE5', bottom: '#EF476F', long: true, hair: '#C98443', arms: [[up(there) + 0.7, -2.4], [-0.7, up(0)]], legs: [[-0.25, -0.1], [0.2, 0.1]] }), { sx: 0.76 });
  at(c, lerp(395, 565, there), 672 - arc * 95, () => { oval(c, 0, 0, 23, 23, '#fff'); shape(c, 'M0-23A23 23 0 0 1 20-11L0 0Z', '#EF476F'); shape(c, 'M20 11A23 23 0 0 1 0 23L0 0Z', '#FFC93C'); shape(c, 'M-20 11A23 23 0 0 1-20-11L0 0Z', '#118AB2'); }, { r: T * 2.5 });

  // Sandcastle
  at(c, 1960, 790, () => {
    shape(c, 'M-70 0L-62-46H-66V-58H-54V-50H-46V-58H-34V-46H-22V-84H-26V-98H-14V-90H-6V-98H6V-90H14V-98H26V-84H22V-46H34V-58H46V-50H54V-58H66V-46H62L70 0Z', '#E3B566'); shape(c, 'M-12 0V-22C-12-36 12-36 12-22V0Z', '#B98A45');
    line(c, [[0, -96], [0, -132]], 3, '#7A5230'); shape(c, 'M0-132L26-122L0-112Z', '#EF476F');
    at(c, 104, 4, () => person(c, { skin: 1, top: '#43AA8B', bottom: '#FFC93C', arms: [[-0.9 + wave(T, 4) * 0.3, -1.3], [-0.5, -1.2 + wave(T, 4) * 0.4]], legs: [[-0.5, 0.7], [0.4, 0.9]], lean: -0.12 }), { sx: 0.56 });
  }, { sx: 0.95 });
  // Surfer carrying a board
  at(c, 2150, 716, () => { shape(c, 'M-34-190C-58-120-58-60-34 6C-10-60-10-120-34-190Z', '#FFC93C'); line(c, [[-34, -178], [-34, -4]], 4, '#EF476F'); person(c, { skin: 4, top: '#22303C', bottom: '#22303C', arms: [[-0.6, -0.9], [2.4 + wave(T, 5) * 0.25, 2.9 + wave(T, 5) * 0.4]] }); }, { sx: 0.66 });
}

/** Everything around our umbrella. `show` is the recipe being cooked, if any. */
function cookout(c, T, spots, show, hot) {
  bunting(c, T);
  palm(c, 60, 930, 1.25, T, 1);
  palm(c, 2330, 940, 1.3, T, 3);

  // Two friends dancing beside the food
  const beat = Math.abs(wave(T, 4.4));
  at(c, 1530, 835 - beat * 9, () => person(c, { skin: 0, top: '#FFC93C', bottom: '#43AA8B', arms: [[-2.5 + wave(T, 4.4) * 0.4, -2.9], [2.5 + wave(T, 4.4) * 0.4, 2.8]], legs: [[-0.2 - beat * 0.15, 0.1], [0.2 + beat * 0.15, -0.1]], lean: wave(T, 2.2) * 0.08 }), { sx: 0.9 });
  at(c, 1660, 835 - (1 - beat) * 9, () => person(c, { skin: 2, top: '#EF476F', bottom: '#fff', long: true, arms: [[-1.8, -2.8 + wave(T, 4.4) * 0.5], [1.8, 2.8 + wave(T, 4.4) * 0.5]], lean: wave(T, 2.2, 1) * 0.09 }), { sx: 0.88 });

  // Our umbrella, a friend in the shade, and the cook
  shadow(c, 1080, 900, 190);
  umbrella(c, 1085, 900, 1.04, T, '#EF476F', '#FFF8EA', { r: 0.05 });
  chair(c, 985, 905, 1.05, '#43AA8B');
  at(c, 968, 900, () => {
    const s = SKIN[3], sip = Math.max(0, wave(T, 0.8)) * 0.5;
    line(c, [[0, -62], [62, -80], [88, -8]], 15, s); shape(c, 'M-34-112C-46-60-20-46 16-48L20-72C-4-72-4-96-8-116Z', '#118AB2');
    const [hx, hy] = limb(c, -12, -104, 0.9, 32, 1.9 + sip, 28, 11, s);
    at(c, hx, hy + 14, k => dishes.shake(k, T), { sx: 0.3 });
    oval(c, -24, -142, 19, 21, s); shape(c, 'M-46-138C-50-176-4-174-4-146C-16-158-30-156-46-138Z', '#7A4A28'); box(c, -26, -150, 26, 9, 4, '#22303C'); c.beginPath(); c.arc(-14, -134, 5, 0.2, 2.4); c.strokeStyle = '#2B2320'; c.lineWidth = 2; c.stroke();
  });
  at(c, STATION.x + (show ? 108 : 66), 922, () => {
    const f = Math.max(0, wave(T, 2.8));
    const hands = person(c, { skin: 1, top: '#ffffff', bottom: '#22303C', hat: 'chef', arms: show ? [[-0.5, -1.4 - f * 0.25], [2.3, 2.9 + wave(T, 5) * 0.25]] : [[-0.4, -1.5], [0.2, -1.3 - f * 0.5]] });
    shape(c, 'M-15-148H15L20-88H-20Z', '#EF476F');
    if (!show) at(c, hands[1][0], hands[1][1] - 92, () => { line(c, [[0, 0], [-40, -4]], 5, '#3A3F47'); shape(c, 'M-40-10L-66-14V6L-40 0Z', '#8B97A3'); }, { r: 0.1 - f * 0.4 });
  }, { sx: 1.02 });

  table(c, 400, 555); table(c, 1436, 555);
  for (const { id, x, y, i } of spots) {
    const k = ((T * 0.3 - i * 0.137) % 1 + 1) % 1;
    const h = hop(k / 0.24, 46), lift = hot === id ? 1.18 : 1;
    at(c, x, y, q => dishes[id](q, T + i), { sx: 0.41 * h.sx * lift, sy: 0.41 * h.sy * lift }) ;
    if (k < 0.24 && h.y) oval(c, x, y + 1, 20, 3, '#00000018');
  }

  station(c, T, !!show);
  // Cooler and a basket of vegetables
  at(c, 1392, 950, () => { box(c, -48, -56, 96, 56, 8, '#2F9FD0'); box(c, -52, -66, 104, 16, 7, '#ffffff'); box(c, -22, -40, 44, 16, 4, '#ffffffcc'); }, { sx: 0.8 });
  at(c, 850, 965, () => { ['spinach', 'redPepper', 'cauliflower', 'avocado', 'lemon', 'mushroom'].forEach((n, i) => at(c, -36 + i * 15, -44 - (i % 2) * 9 + wave(T, 2, i) * 1.5, k => items[n](k), { r: (i - 3) * 0.2 })); shape(c, 'M-56-40H56L44 0H-44Z', '#C98F50'); shape(c, 'M-52-27H52M-48-13H48', null, '#9C6A38', 4); });
}

/** A beach in another country: its famous sight across the water, and just our umbrella and the cook in front. */
function abroad(c, T, place, show) {
  const { x, y } = STATION, [a, b = '#ffffff'] = place.colors;
  // The sight stands on its own shore, reflected in the shallows
  oval(c, x + 6, 640, 330, 20, '#8CC47E'); oval(c, x + 6, 646, 350, 18, '#F0D9A0');
  at(c, x + 6, 640, () => drawSight(c, place.sight), { sx: 1.32 });
  shore(c, T);
  palm(c, x - 330, 900, 1.05, T, 1); palm(c, x + 372, 905, 1.1, T, 3); palm(c, x - 520, 760, 0.8, T, 2); palm(c, x + 560, 770, 0.85, T, 5);
  for (const [px, py, s, i] of [[x - 430, 800, 0.6, 1], [x + 470, 800, 0.6, 2]]) { towel(c, px + 40, py, 78, i % 2 ? a : b, '#ffffff99'); umbrella(c, px - 20, py, s, T, a, b, { r: -0.1 }); }
  // Bunting in the country's colours
  for (const side of [-1, 1]) {
    const x0 = x + side * 172, x1 = x + side * 560;
    [x0, x1].forEach(q => line(c, [[q, 912], [q, 660]], 7, '#B07B45'));
    const pt = k => [lerp(x0, x1, k), 664 + 150 * k * (1 - k) + wave(T, 1.4, k * 6) * 2];
    line(c, Array.from({ length: 15 }, (_, i) => pt(i / 14)), 2.5, '#6D5B4A');
    for (let i = 0; i < 11; i++) { const [q, r] = pt((i + 0.5) / 11); at(c, q, r, () => shape(c, 'M-13 0H13L0 28Z', place.colors[i % place.colors.length]), { r: wave(T, 2.6, i) * 0.16 }); }
  }
  shadow(c, x - 150, 926, 90);
  umbrella(c, x - 190, 922, 0.82, T, a, b, { r: -0.06 });
  at(c, x + 118, 926, () => {
    const f = Math.max(0, wave(T, 2.8));
    person(c, { skin: 1, top: '#ffffff', bottom: '#22303C', hat: 'chef', arms: [[-0.5, -1.4 - f * 0.25], [2.3, 2.9 + wave(T, 5) * 0.25]] });
    shape(c, 'M-15-148H15L20-88H-20Z', a);
  }, { sx: 1.02 });
  station(c, T, true);
  at(c, x, y + 4, () => show(c), { sx: 0.9 });
}

/** Paint the whole view. cam: world point x,y at screen point fx,fy, `s` pixels per unit, `base` its wide scale. */
export function drawBeach(c, w, h, cam, T, { spots, show, hot, place }) {
  const zoom = cam.s / cam.base;
  const layer = (depth, draw) => {
    const s = cam.base * zoom ** depth;
    c.save();
    c.translate(cam.fx, cam.fy); c.scale(s, s);
    c.translate(-lerp(WORLD.w / 2, cam.x, depth), -lerp(WORLD.h / 2, cam.y, depth));
    draw();
    c.restore();
  };
  layer(0.55, () => sky(c, T));
  if (place && show) {
    // The sea is drawn at full depth here, so its horizon stays behind the sight
    layer(1, () => { openWater(c, T); abroad(c, T, place, show); });
    return;
  }
  layer(0.8, () => sea(c, T));
  layer(1, () => { shore(c, T); backBeach(c, T); cookout(c, T, spots, show, hot); if (show) at(c, STATION.x, STATION.y + 4, () => show(c), { sx: 0.86 }); });
}
