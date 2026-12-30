// Small canvas helpers shared by the food, the cooking steps and the beach.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Progress of v through the range a..b, clamped to 0..1. */
export const span = (v, a, b) => clamp((v - a) / (b - a));
export const smooth = x => x * x * (3 - 2 * x);
export const lerp = (a, b, k) => a + (b - a) * k;

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const mixed = new Map();
/** Blend two #rrggbb colours. Cached in 20 steps, since this runs every frame. */
export function mix(a, b, k) {
  const step = Math.round(clamp(k) * 20);
  const key = a + b + step;
  let out = mixed.get(key);
  if (!out) {
    const [p, q] = [rgb(a), rgb(b)];
    out = '#' + p.map((v, i) => Math.round(lerp(v, q[i], step / 20)).toString(16).padStart(2, '0')).join('');
    mixed.set(key, out);
  }
  return out;
}

export function oval(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
  c.fillStyle = fill;
  c.fill();
}

export function box(c, x, y, w, h, r, fill) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
}

const paths = new Map();
/** Fill (and optionally stroke) an SVG path string. */
export function shape(c, d, fill, stroke, width = 2) {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(p); }
}

export function line(c, points, width, color) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = 'round';
  c.stroke();
}

/** Draw with the origin moved to x,y, then rotated and scaled. */
export function at(c, x, y, draw, { r = 0, sx = 1, sy = sx, alpha = 1 } = {}) {
  if (alpha <= 0 || sx === 0 || sy === 0) return;
  c.save();
  c.translate(x, y);
  if (r) c.rotate(r);
  if (sx !== 1 || sy !== 1) c.scale(sx, sy);
  if (alpha < 1) c.globalAlpha *= alpha;
  draw(c);
  c.restore();
}

/** A hop with squash on landing. k runs 0..1; returns height and stretch. */
export function hop(k, height) {
  if (k <= 0 || k >= 1) return { y: 0, sx: 1, sy: 1 };
  if (k < 0.18) { const q = Math.sin((k / 0.18) * Math.PI) * 0.16; return { y: 0, sx: 1 + q, sy: 1 - q }; }
  if (k < 0.78) {
    const u = (k - 0.18) / 0.6;
    const q = Math.abs(1 - 2 * u) * 0.1;
    return { y: -height * 4 * u * (1 - u), sx: 1 - q, sy: 1 + q };
  }
  const q = Math.sin(((k - 0.78) / 0.22) * Math.PI) * 0.13;
  return { y: 0, sx: 1 + q, sy: 1 - q };
}

/** Repeatable scatter: item i always lands in the same place on a unit disc. */
export function spot(i) {
  const halton = (n, b) => { let f = 1, r = 0; while (n > 0) { f /= b; r += f * (n % b); n = Math.floor(n / b); } return r; };
  const radius = Math.sqrt(halton(i + 1, 2)) * 0.95;
  const angle = halton(i + 1, 3) * TAU;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}
