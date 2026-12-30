import { TAU, at, box, clamp, hop, lerp, line, mix, oval, shape, smooth, span, spot } from './draw.js';
import { dishes, items } from './food.js';

/** Seconds one cooking step takes before it plays again. */
export const STEP_SECONDS = 6;

// Every vessel stands on y = 0. `mid` is where its contents sit.
const vessels = {
  pan: {
    mid: -13, rx: 60, ry: 12, wide: 74,
    back(c) { box(c, 76, -21, 78, 11, 5, '#3A3F47'); box(c, 118, -19, 30, 7, 4, '#C98A4B'); shape(c, 'M-86-18C-82 4-60 3-50 3H50C60 3 82 4 86-18Z', '#2E3238'); oval(c, 0, -18, 86, 21, '#59616C'); oval(c, 0, -15, 78, 17, '#3A3F47'); },
    front() {},
  },
  bowl: {
    mid: -60, rx: 50, ry: 10, wide: 70,
    back(c) { oval(c, 0, -64, 80, 21, '#8FA6B2'); oval(c, 0, -60, 74, 17, '#B9CBD4'); },
    front(c) { shape(c, 'M-80-64C-74-42-36-43 0-43C36-43 74-42 80-64C80-20 46 0 30 0H-30C-46 0-80-20-80-64Z', '#DCE8EE'); shape(c, 'M-68-42C-62-24-52-14-42-9', null, '#ffffff', 5); },
  },
  pot: {
    mid: -92, rx: 46, ry: 9, wide: 66,
    back(c) { oval(c, 0, -96, 76, 19, '#5B646E'); oval(c, 0, -92, 70, 15, '#AEBBC4'); },
    front(c) { shape(c, 'M-76-96C-70-76-34-77 0-77C34-77 70-76 76-96V-10C76 2-76 2-76-10Z', '#39414B'); box(c, -90, -78, 16, 12, 5, '#22282F'); box(c, 74, -78, 16, 12, 5, '#22282F'); box(c, -34, -58, 68, 40, 7, '#1C2127'); box(c, -26, -52, 52, 18, 4, '#7FE0C3'); [-16, 0, 16].forEach(x => oval(c, x, -26, 4, 4, '#8792A0')); },
  },
  strainer: {
    mid: -84, rx: 46, ry: 9, wide: 66,
    back(c) { oval(c, 0, -50, 70, 16, '#4C97B8'); oval(c, 0, -88, 80, 20, '#EFE7D6'); },
    front(c, p) {
      shape(c, 'M-80-88C-72-68-34-69 0-69C34-69 72-68 80-88L68-52C40-30-40-30-68-52Z', '#FBF6EA');
      shape(c, 'M-70-50C-64-32-32-31 0-31C32-31 64-32 70-50C70-14 40 0 26 0H-26C-40 0-70-14-70-50Z', '#62AFD0');
      for (let i = 0; i < 3; i++) { const d = (p * 7 + i / 3) % 1; oval(c, (i - 1) * 18, -26 + d * 20, 3 * (1 - d * 0.4), 5 * (1 - d * 0.4), '#EAF8FD'); }
    },
  },
  board: {
    mid: -14, rx: 62, ry: 9, wide: 76,
    back(c) { box(c, -92, -20, 184, 20, 8, '#B9793F'); box(c, -92, -24, 184, 18, 8, '#DDA466'); shape(c, 'M-78-18H30M-60-12H70', null, '#C98F50', 1.6); },
    front() {},
  },
  tray: {
    mid: -11, rx: 68, ry: 9, wide: 80,
    back(c) { box(c, -94, -16, 188, 16, 7, '#8C99A3'); box(c, -86, -20, 172, 16, 5, '#FFF8E6'); },
    front() {},
  },
  oven: {
    mid: -46, rx: 52, ry: 5, wide: 70,
    back(c, p, T) {
      box(c, -92, -128, 184, 128, 10, '#DDE4E8'); box(c, -92, -128, 184, 24, 10, '#4E5963');
      [-66, -42, 66].forEach(x => oval(c, x, -116, 6, 6, '#fff'));
      box(c, -76, -94, 152, 78, 8, mix('#5A2A12', '#C4521A', 0.6 + 0.3 * Math.sin(T * 3)));
      line(c, [[-70, -36], [70, -36]], 3, '#D9B27A');
    },
    front(c) { box(c, -76, -94, 152, 78, 8, '#ffffff18'); box(c, -60, -10, 120, 6, 3, '#4E5963'); },
  },
  blender: {
    mid: -62, rx: 24, ry: 5, wide: 33,
    back(c) { box(c, -38, -34, 76, 34, 9, '#39414B'); oval(c, 0, -16, 9, 9, '#FFC93C'); shape(c, 'M-44-140H44L32-34H-32Z', '#D6EEF6'); },
    front(c, p, T) {
      shape(c, 'M40-128C66-128 62-62 35-66', null, '#D6EEF6', 7);
      const q = p > 0.46 ? Math.sin(T * 22) * 3 : 0;
      shape(c, 'M-34-118L-28-52', null, '#ffffffaa', 5); box(c, -42 + q * 0.3, -152 + q * 0.3, 84, 13, 5, '#39414B');
    },
  },
  cups: {
    mid: -50, rx: 0, ry: 0, wide: 0,
    back() {},
    front(c, p) {
      [-58, 0, 58].forEach((x, i) => at(c, x, 0, () => {
        const full = smooth(span(p, 0.08 + i * 0.13, 0.24 + i * 0.13));
        shape(c, 'M-24-54H24L18-3C17 1-17 1-18-3Z', '#E6F4F9');
        c.save(); c.beginPath(); c.rect(-30, -48 * full, 60, 60); c.clip();
        shape(c, 'M-22-48H22L17-5C16-2-16-2-17-5Z', '#F6D79A'); c.restore();
        if (full > 0.95) at(c, 0, -52, k => items.whippedCream(k), { sx: 1.05 });
      }));
    },
  },
};

const tools = {
  spoon(c) { line(c, [[0, 0], [26, -74]], 7, '#C58A4E'); oval(c, -2, 4, 13, 8, '#DDA466', -0.3); },
  spatula(c) { line(c, [[4, -8], [34, -80]], 6, '#3A3F47'); shape(c, 'M-20 4L-12-10H14L18 4Z', '#8B97A3'); },
  whisk(c) { line(c, [[8, -34], [22, -82]], 7, '#3A3F47'); [-9, -4, 1].forEach(w => { c.beginPath(); c.ellipse(0, -14, Math.abs(w) + 3, 23, 0.29, 0, TAU); c.strokeStyle = '#EDF3F6'; c.lineWidth = 2.4; c.stroke(); }); },
  knife(c) { shape(c, 'M-34 0L18 0V-14H-22C-30-13-34-6-34 0Z', '#DDE6EB'); box(c, 18, -15, 36, 11, 5, '#4A3326'); },
  grater(c) { shape(c, 'M-14 24L-9-24H9L14 24Z', '#C6D2D9'); for (let i = 0; i < 9; i++) oval(c, (i % 3 - 1) * 7, -12 + Math.floor(i / 3) * 12, 2, 2.6, '#7D8C96'); shape(c, 'M-7-24C-7-38 7-38 7-24', null, '#4E5963', 4); },
};

export function flames(c, x, y, w, T, size = 1) {
  const n = Math.round(w / 15);
  for (let i = 0; i < n; i++) {
    const fx = x - w / 2 + (i + 0.5) * (w / n);
    const h = (17 + 7 * Math.sin(T * 9 + i * 2.1) + 4 * Math.sin(T * 15 + i)) * size;
    const lean = 3 * Math.sin(T * 6 + i);
    for (const [k, color] of [[1, '#FF7A2B'], [0.6, '#FFC93C']]) {
      c.beginPath(); c.moveTo(fx - 8 * k, y);
      c.quadraticCurveTo(fx - 8 * k, y - h * 0.5 * k, fx + lean, y - h * k);
      c.quadraticCurveTo(fx + 8 * k, y - h * 0.5 * k, fx + 8 * k, y);
      c.fillStyle = color; c.fill();
    }
  }
}

export function steam(c, x, y, T, { n = 4, width = 60, color = '#ffffff', size = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const k = (T * 0.35 + i / n) % 1;
    c.save();
    c.globalAlpha *= 0.36 * Math.sin(k * Math.PI);
    oval(c, x + (i / Math.max(1, n - 1) - 0.5) * width + Math.sin(T * 1.6 + i * 2) * 7 * size, y - k * 70 * size, (7 + k * 13) * size, (7 + k * 13) * size, color);
    c.restore();
  }
}

// The little sign that says how long, how hot or how cold.
function sign(c, text, p) {
  const cold = /freez|chill/i.test(text), hot = /°/.test(text);
  c.font = '700 15px system-ui, sans-serif';
  const w = c.measureText(text).width + 48;
  at(c, 0, -172, () => {
    box(c, -w / 2, -17, w, 34, 17, '#22303C');
    at(c, -w / 2 + 18, 0, () => {
      if (cold) for (let i = 0; i < 3; i++) at(c, 0, 0, () => line(c, [[-8, 0], [8, 0]], 2.4, '#A9E3FF'), { r: (i * Math.PI) / 3 + p });
      else if (hot) { line(c, [[0, -8], [0, 5]], 5, '#fff'); oval(c, 0, 6, 5, 5, '#FF6B4A'); line(c, [[0, 5], [0, 5 - 11 * clamp(p * 1.6)]], 2.4, '#FF6B4A'); }
      else { oval(c, 0, 0, 10, 10, '#fff'); line(c, [[0, 0], [Math.sin(p * TAU * 3) * 7, -Math.cos(p * TAU * 3) * 7]], 2, '#22303C'); line(c, [[0, 0], [Math.sin(p * TAU / 2) * 5, -Math.cos(p * TAU / 2) * 5]], 2.4, '#EF476F'); }
    });
    c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'left';
    c.fillText(text, -w / 2 + 34, 1);
  });
}

/** Where an ingredient is while it jumps in: k 0..1 along the arc. */
function leap(k, i, x, y, height = 105) {
  const from = i % 2 ? 150 : -150;
  return [lerp(from, x, k), lerp(-10, y, k) - height * 4 * k * (1 - k) * 0.9];
}

const BIG = new Set(['patty', 'wrap', 'bunBase', 'bunTop']);
const TALL = new Set(['milk', 'cream', 'almondMilk', 'peanutButter', 'tomatoSauce']);

/**
 * Draw one recipe step. p is 0..1 through the step, T is the running clock.
 * The step comes from src/data/cookSteps.js.
 */
export function drawStep(c, step, p, T) {
  if (step.dish) return serve(c, step, p, T);
  const v = vessels[step.v];
  const { act } = step;
  const add = step.add ?? [], has = step.has ?? [];
  const busy = add.length || step.pour || step.dust;
  const u = span(p, busy ? 0.46 : 0.08, 0.94);
  const acting = u > 0 && u < 1;
  const gone = 1 - span(p, 0.96, 1);

  if (step.heat) flames(c, 0, 9, 130, T, 0.95);
  const tilt = act === 'tilt' && acting ? Math.sin(u * TAU * 2) * 0.13 : 0;
  const shiver = step.heat ? Math.sin(T * 30) * 0.4 : 0;

  at(c, shiver, tilt ? -8 : 0, () => {
    v.back(c, p, T);

    // Liquid
    const before = step.pool, after = step.poolTo ?? step.pool;
    if (after) {
      const k = smooth(step.pour ? span(p, 0.18, 0.5) : u);
      const color = before ? mix(before[0], after[0], k) : after[0];
      let level = lerp(before ? before[1] : 0, after[1], k);
      if (act === 'tilt') level = lerp(level, 1.05, u);
      if (act === 'fold') {
        const f = smooth(span(u, 0.2, 0.6));
        c.save(); c.beginPath(); c.rect(-120, -80, 120 + (1 - f) * 120, 140); c.clip();
        oval(c, 0, v.mid, v.wide * level, v.ry * 1.25 * level, color); c.restore();
        if (f > 0) { oval(c, -v.wide * level * 0.47, v.mid - 4 * f, v.wide * level * 0.5, v.ry * 1.2 * f, mix(color, '#F0A52A', 0.35)); }
      } else {
        oval(c, 0, v.mid + 2, v.wide * level, v.ry * 1.25 * level, color);
        if ((act === 'whisk' || act === 'swirl') && acting) for (let i = 0; i < 3; i++) {
          c.beginPath(); c.ellipse(0, v.mid + 2, v.wide * level * (0.25 + i * 0.25), v.ry * 1.25 * level * (0.25 + i * 0.25), 0, T * 7 + i, T * 7 + i + 3.6);
          c.strokeStyle = step.swirl ?? '#ffffff88'; c.lineWidth = act === 'swirl' ? 5 : 2.5; c.stroke();
        }
        if (act === 'boil' && acting) for (let i = 0; i < 7; i++) { const [x, y] = spot(i); const k = (T * 1.6 + i * 0.37) % 1; oval(c, x * v.rx, v.mid + y * v.ry, 5 * k, 3 * k, '#ffffffbb'); }
      }
    }

    // What is in there, back to front
    const brown = step.brown ? lerp(step.brown[0], step.brown[1], u) : 0;
    const all = [...has.map((name, i) => ({ name, i, k: 1 })), ...add.map((name, j) => ({ name, i: has.length + j, j, k: span(p, 0.03 + j * (0.3 / add.length), 0.2 + j * (0.3 / add.length)) }))];
    all.forEach(o => { const [x, y] = BIG.has(o.name) || (all.length === 1 && !TALL.has(o.name)) ? [0, 0.1] : spot(o.i); o.x = x * v.rx; o.y = v.mid + y * v.ry; });
    all.sort((a, b) => a.y - b.y);
    const flying = [];
    for (const o of all) {
      if (o.k <= 0) continue;
      if (o.k < 1) { flying.push(o); continue; }
      let { x, y } = o, r = (o.i * 0.7) % 0.6 - 0.3, sx = o.j === undefined ? 1 : gone, sy = sx;
      if (BIG.has(o.name)) r = 0;
      let name = o.name === 'egg' ? 'yolk' : o.name;
      if (acting) {
        if (act === 'stir' || act === 'whisk') { const a = Math.sin(T * 3.2 + o.i) * 0.5; x += Math.cos(T * 3.2 + o.i) * 7; y += Math.sin(T * 3.2 + o.i) * 2.5; r += a * 0.5; }
        if (act === 'toss' || act === 'flip') { const h = hop(span((u * 2 + (act === 'toss' ? o.i * 0.09 : 0)) % 1, 0, 0.72), act === 'flip' ? 90 : 58); y += h.y; sx *= h.sx; sy *= h.sy; if (h.y) r += span((u * 2) % 1, 0.1, 0.6) * (act === 'flip' ? Math.PI * 2 : 2.4); }
        if (act === 'press') { const q = 0.5 + 0.5 * Math.sin(u * TAU * 2 - 1.5); sx *= 1 + q * 0.16; sy *= 1 - q * 0.42; }
        if (step.heat && !act) y += Math.abs(Math.sin(T * 8 + o.i * 1.7)) * -2.5;
      }
      if (act === 'wilt') { sx *= lerp(1, 0.62, u); sy *= lerp(1, 0.5, u); }
      if (act === 'chop') { sx *= lerp(1, 0.75, u); sy *= lerp(1, 0.75, u); }
      if (act === 'melt' && (name === 'butter' || name === 'cheese')) { sx *= lerp(1, name === 'butter' ? 0.2 : 1.5, u); sy *= lerp(1, name === 'butter' ? 0.15 : 0.7, u); }
      if (act === 'fold') { x -= 34 * smooth(span(u, 0.2, 0.6)); if (u > 0.5) { sx = 0; } }
      at(c, x, y - 6, k => items[name](k, brown), { r, sx, sy });
    }
    v.front(c, p, T);

    // Still in the air, so in front of the rim
    for (const o of flying) {
      const [x, y] = leap(o.k, o.j, o.x, o.y);
      at(c, x, y - 6, k => items[o.name](k, 0), { r: (1 - o.k) * (o.j % 2 ? 3 : -3), sx: Math.min(1, o.k * 5) });
    }

    // Lid
    if (act === 'lid') {
      const down = smooth(span(u, 0, 0.18));
      at(c, 0, v.mid - 8 - (1 - down) * 80 + (down === 1 ? Math.abs(Math.sin(T * 14)) * -1.6 : 0), () => {
        shape(c, 'M-82 4C-76-34 76-34 82 4C60 14-60 14-82 4Z', '#9FB3BFdd'); shape(c, 'M-56-8C-44-20-26-23-12-24', null, '#ffffffbb', 5); oval(c, 0, -28, 11, 7, '#3A3F47');
      });
      if (step.heat && down === 1) steam(c, 0, v.mid - 34, T, { n: 3 });
    }
  }, { r: tilt });

  // Something being poured
  if (step.pour) {
    const k = span(p, 0.03, 0.14), out = span(p, 0.5, 0.58);
    const y = v.mid - 78;
    if (out < 1) {
      if (k === 1 && out === 0) {
        const sway = Math.sin(T * 5) * 3;
        c.beginPath(); c.moveTo(34, y - 6); c.quadraticCurveTo(12 + sway, y + 2, 6 + sway, v.mid + 2);
        c.strokeStyle = step.pour[1]; c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
        oval(c, 6 + sway, v.mid + 2, 13, 4, step.pour[1]);
      }
      at(c, 56, y - 6, q => items[step.pour[0]](q), { r: -1.75 * k * (1 - out), sx: Math.min(k * 2, 1) * (1 - out) * 1.1 });
    }
  }

  // Seasoning
  if (step.dust && p < 0.62) {
    step.dust.forEach((color, i) => {
      for (let n = 0; n < 12; n++) {
        const d = (T * 1.1 + n / 12 + i * 0.3) % 1;
        const x = (i - (step.dust.length - 1) / 2) * 32 + Math.sin(n * 5.3) * 13;
        oval(c, x, v.mid - 84 + d * 80, 2.4, 2.4, color);
      }
      at(c, (i - (step.dust.length - 1) / 2) * 32, v.mid - 96 + Math.sin(T * 14 + i) * 5, () => { shape(c, 'M-11-20H11V4C11 10-11 10-11 4Z', '#ffffff'); box(c, -11, -14, 22, 12, 0, color); box(c, -11, 2, 22, 8, 4, '#7C8791'); });
    });
  }

  // Tools
  const tool = step.tool ?? { stir: 'spoon', whisk: 'whisk', swirl: 'spoon', chop: 'knife', press: 'spatula', flip: 'spatula', toss: 'spatula', grate: 'grater', fold: 'spatula' }[act];
  if (tool && tools[tool] && acting) {
    const a = T * (act === 'whisk' ? 11 : 3.2), top = v.mid - 4;
    if (act === 'chop') at(c, Math.sin(u * 9) * 44, top - Math.abs(Math.sin(T * 9)) * 26, tools.knife);
    else if (act === 'press') at(c, 0, top - 14 - (0.5 - 0.5 * Math.sin(u * TAU * 2 - 1.5)) * 34, tools.spatula, { sx: 1.5 });
    else if (act === 'flip' || act === 'toss') at(c, 70, top + 4 - Math.max(0, Math.sin(u * TAU * 2)) * 18, tools.spatula, { r: 0.35 });
    else if (act === 'fold') at(c, 60 - 90 * smooth(span(u, 0.1, 0.6)), top - 6 - Math.sin(span(u, 0.1, 0.6) * Math.PI) * 36, tools.spatula, { r: 0.3 });
    else if (act === 'grate') {
      at(c, 0, v.mid - 78, tools.grater, { r: 0.5 });
      at(c, 16 + Math.sin(T * 9) * 9, v.mid - 88 + Math.sin(T * 9) * 13, k => items.chocolate(k), { r: 0.5, sx: 0.8 });
      for (let n = 0; n < 10; n++) { const d = (T * 1.2 + n / 10) % 1; at(c, Math.sin(n * 4.7) * 30, v.mid - 56 + d * 54, k => box(k, -4, -1.2, 8, 2.4, 1, '#6B3F2A'), { r: n + d * 4 }); }
    } else at(c, Math.cos(a) * v.rx * 0.55, top + Math.sin(a) * v.ry * 0.7, tools[tool]);
  }

  if (step.heat && act !== 'lid') steam(c, 0, v.mid - 26, T);
  if (act === 'chill') for (let i = 0; i < 9; i++) {
    const d = (T * 0.22 + i / 9) % 1;
    at(c, Math.sin(i * 3.1) * 88 + Math.sin(T + i) * 6, v.mid - 100 + d * 120, () => { for (let j = 0; j < 3; j++) line(c, [[-6, 0], [6, 0]], 2, '#8FD0F2'); at(c, 0, 0, () => line(c, [[-6, 0], [6, 0]], 2, '#8FD0F2'), { r: 1.05 }); at(c, 0, 0, () => line(c, [[-6, 0], [6, 0]], 2, '#8FD0F2'), { r: 2.1 }); }, { r: T + i, alpha: Math.sin(d * Math.PI) });
  }
  if (step.tag) sign(c, step.tag, p);
}

// The last step: toppings jump onto the finished dish and it bounces.
function serve(c, step, p, T) {
  const add = step.add ?? [];
  let bump = 0;
  const top = step.dish === 'smash-burger' ? -86 : -76;
  const airborne = [];
  add.forEach((name, j) => {
    const start = 0.12 + j * (0.5 / add.length);
    const k = span(p, start, start + 0.18);
    if (k > 0 && k < 1) airborne.push([name, j, k]);
    bump = Math.max(bump, Math.sin(span(p, start + 0.18, start + 0.28) * Math.PI));
  });
  const h = hop(span(p, 0.8, 0.98), 46);
  const arrive = smooth(span(p, 0, 0.08));
  at(c, 0, h.y, k => dishes[step.dish](k, T), { sx: arrive * h.sx * (1 + bump * 0.07), sy: arrive * h.sy * (1 - bump * 0.09) });
  for (const [name, j, k] of airborne) {
    const [x, y] = leap(k, j, (j % 3 - 1) * 16, top, 90);
    at(c, x, y, q => items[name](q, 0), { r: (1 - k) * 3, sx: Math.min(1, k * 5) * (1 - span(k, 0.9, 1) * 0.6) });
  }
  if (step.dish && p > 0.3) steam(c, 0, top - 14, T, { n: 3, width: 40, size: 0.7, color: step.cold ? '#D8F1FF' : '#ffffff' });
}
