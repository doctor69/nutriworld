// Runs the meal plan page: the beach behind it, the food on the cards and the
// step-by-step cooking view. One clock and one frame loop drive all of it.
import { planRecipes } from '../../data/mealPlan.js';
import { cookSteps } from '../../data/cookSteps.js';
import { at, box, clamp, hop, mix, oval } from './draw.js';
import { dishes } from './food.js';
import { STEP_SECONDS, drawStep } from './cook.js';
import { STATION, WORLD, drawBeach, tableSpots } from './beach.js';

const recipeById = Object.fromEntries(planRecipes.map(r => [r.id, r]));
const spots = tableSpots(planRecipes.map(r => r.id));
const HOP_SECONDS = 3.4;   // the finished dish hops on its card
const CARD_STEP = 2.8;     // then each step plays, faster than in the cooking view
const $ = id => document.getElementById(id);

export function startCookout() {
  const beach = $('beach');
  const ctx = beach?.getContext('2d');
  if (!ctx || !ctx.roundRect) return; // very old browser: the page still works without the scene

  const hero = $('beach-view'), dialog = $('cook');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !calm.matches;
  let T = 5;                      // scene clock, stops while paused
  let quality = 1;
  let dirty = true;               // something changed that a paused scene must show
  let cooking = null;             // { recipe, step, since }
  let hot = null;                 // dish under the pointer
  let pan = null;                 // where the person dragged the view to
  const cam = { x: 1200, y: 500, s: 1, base: 1, fx: 0, fy: 0, ready: false };

  // ---------- canvases ----------
  const fit = (canvas, maxPixels) => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return null;
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(maxPixels / (w * h))) * quality;
    const W = Math.round(w * ratio), H = Math.round(h * ratio);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    return { w, h, ratio };
  };

  // ---------- camera ----------
  const sections = [['shopping', 1720, 560, 1.16], ['plan-recipes', 1190, 700, 1.45], ['week', 700, 560, 1.16]].map(([id, x, y, zoom]) => ({ el: $(id), x, y, zoom }));

  function target(w, h) {
    const base = Math.max(h / WORLD.h, w / WORLD.w);
    if (cooking) {
      // The part of the screen the instructions leave free
      const beside = dialog.offsetWidth < w - 10;
      const fw = beside ? w - dialog.offsetWidth - (w - dialog.offsetLeft - dialog.offsetWidth) : w;
      const fh = beside ? Math.min(h, innerHeight) : Math.min(h, innerHeight) - dialog.offsetHeight + 20;
      const s = Math.min(fw / 330, fh / 300, 1.9);
      // Keep the grill's feet at the bottom, so spare height shows the umbrella and the sea
      return { x: STATION.x, y: Math.min(STATION.y - 58, 955 - fh / 2 / s), s, base, fx: fw / 2, fy: fh / 2 };
    }
    const here = sections.find(q => q.el.getBoundingClientRect().top < h * 0.45);
    let x, y, s;
    if (here) { ({ x, y } = here); s = base * here.zoom; }
    else {
      s = base; y = 500;
      const narrow = w / s < 1500;
      x = pan ?? (narrow ? 1190 + Math.sin(T * 0.09 - 0.45) * 430 : 1200);
    }
    const hw = w / 2 / s, hh = h / 2 / s;
    return { x: clamp(x, hw, WORLD.w - hw), y: clamp(y, hh, WORLD.h - hh), s, base, fx: w / 2, fy: h / 2 };
  }

  function moveCamera(w, h, dt) {
    const to = target(w, h);
    const k = playing && cam.ready ? 1 - Math.exp(-dt * (dragging ? 14 : 3.2)) : 1;
    const from = { ...cam };
    cam.base = to.base;
    for (const key of ['x', 'y', 'fx', 'fy']) cam[key] += (to[key] - cam[key]) * k;
    cam.s = cam.ready ? cam.s * (to.s / cam.s) ** k : to.s;
    cam.ready = true;
    return Math.abs(cam.x - from.x) + Math.abs(cam.y - from.y) > 0.3 || Math.abs(cam.s / from.s - 1) > 0.0005;
  }

  // ---------- food on the cards ----------
  const onScreen = new Map(); // canvas -> clock when it came into view
  const watcher = new IntersectionObserver(entries => {
    for (const e of entries) e.isIntersecting ? onScreen.set(e.target, T) : onScreen.delete(e.target);
    dirty = true;
  }, { rootMargin: '40px' });
  document.querySelectorAll('.food-stage').forEach(el => watcher.observe(el));

  function drawCard(canvas, since) {
    const size = fit(canvas, 6e5);
    if (!size) return;
    const { w, h, ratio } = size, c = canvas.getContext('2d');
    const recipe = recipeById[canvas.dataset.recipe];
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.fillStyle = recipe ? mix(recipe.color, '#ffffff', 0.72) : '#A9E2F5';
    c.fillRect(0, 0, w, h);
    if (recipe) {
      oval(c, w / 2, h + 18, w * 0.75, 62, '#F6DDA3');
      const steps = cookSteps[recipe.id];
      const t = (T - since) % (HOP_SECONDS + steps.length * CARD_STEP);
      const s = h / 226;
      at(c, w / 2, h - 24, () => {
        if (t < HOP_SECONDS || !playing) {
          const j = hop(((t / HOP_SECONDS) * 2) % 1, 38);
          oval(c, 0, 1, 60 + j.y * 0.4, 6, '#00000018');
          at(c, 0, j.y, q => dishes[recipe.id](q, T), { sx: 1.25 * j.sx, sy: 1.25 * j.sy });
        } else {
          const n = Math.floor((t - HOP_SECONDS) / CARD_STEP);
          drawStep(c, steps[n], ((t - HOP_SECONDS) / CARD_STEP) % 1, T);
        }
      }, { sx: s });
    } else {
      // The day's meals on a beach towel, hopping in turn
      box(c, -10, h * 0.42, w + 20, h * 0.1, 0, '#2FB6D3'); box(c, -10, h * 0.5, w + 20, h, 0, '#F6DDA3');
      const list = canvas.dataset.dishes.split(' '), gap = w / (list.length + 0.3);
      list.forEach((id, i) => {
        const k = ((T * 0.34 - i * 0.22) % 1 + 1) % 1, j = hop(k / 0.26, 20);
        const x = gap * (i + 0.65), y = h - 13;
        oval(c, x, y + 1, 32, 4, '#00000018');
        at(c, x, y + j.y, q => dishes[id](q, T + i), { sx: 0.47 * j.sx, sy: 0.47 * j.sy });
      });
    }
  }

  // ---------- cooking view ----------
  function showDish(c, id, party) {
    const j = hop((T * 0.55) % 1, 40);
    at(c, 0, j.y, q => dishes[id](q, T), { sx: 1.2 * j.sx, sy: 1.2 * j.sy });
    if (party) for (let i = 0; i < 26; i++) {
      const d = (T * 0.32 + i * 0.137) % 1;
      at(c, Math.sin(i * 7.3) * 150, -190 + d * 210, q => box(q, -4, -2.5, 8, 5, 1, ['#EF476F', '#FFC93C', '#43AA8B', '#118AB2'][i % 4]), { r: T * 3 + i, alpha: Math.min(1, (1 - d) * 3) });
    }
  }

  function stage(c) {
    const { recipe, step, since } = cooking, steps = cookSteps[recipe.id];
    if (step === 0 || step > steps.length) return showDish(c, recipe.id, step > 0);
    drawStep(c, steps[step - 1], playing ? ((T - since) / STEP_SECONDS) % 1 : 0.62, T);
  }

  const node = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? '', className: cls ?? '' });

  function showStep(step) {
    const { recipe } = cooking, n = recipe.steps.length;
    cooking.step = clamp(step, 0, n + 1);
    cooking.since = T;
    dirty = true;
    const text = $('cook-text');
    if (cooking.step === 0) {
      const list = node('ul');
      recipe.ingredients.forEach(i => list.append(node('li', i)));
      text.replaceChildren(node('h3', 'What you need'), list);
    } else if (cooking.step <= n) {
      text.replaceChildren(node('h3', `Step ${cooking.step} of ${n}`), node('p', recipe.steps[cooking.step - 1]));
    } else {
      const { protein, carbs, kcal } = recipe.nutrition;
      text.replaceChildren(node('h3', 'Done'), node('p', `${protein} g protein, ${carbs} g net carbs and about ${kcal} calories ${recipe.servingNote}.`));
      if (recipe.tip) text.append(node('p', recipe.tip, 'small'));
    }
    text.scrollTop = 0;
    [...$('cook-dots').children].forEach((dot, i) => dot.classList.toggle('on', i < cooking.step));
    $('cook-prev').disabled = cooking.step === 0;
    $('cook-next').textContent = cooking.step === 0 ? 'Start cooking' : cooking.step < n ? 'Next step' : cooking.step === n ? 'Finish' : 'Cook it again';
  }

  let opener = null;
  function openCook(id, from = null) {
    opener = from;
    cooking = { recipe: recipeById[id], step: 0, since: T };
    $('cook-title').textContent = cooking.recipe.name;
    $('cook-dots').replaceChildren(...cooking.recipe.steps.map(() => node('i')));
    showStep(0);
    document.documentElement.classList.add('cooking');
    dialog.showModal();
  }
  const forward = () => showStep(cooking.step > cooking.recipe.steps.length ? 0 : cooking.step + 1);

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('cooking');
    cooking = null; dirty = true;
    // The page was hidden when the browser tried to put focus back.
    setTimeout(() => opener?.focus({ preventScroll: true }), 60);
  });
  $('cook-close').addEventListener('click', () => dialog.close());
  $('cook-next').addEventListener('click', forward);
  $('cook-prev').addEventListener('click', () => showStep(cooking.step - 1));
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' && cooking.step <= cooking.recipe.steps.length) forward();
    if (e.key === 'ArrowLeft') showStep(cooking.step - 1);
  });
  document.querySelectorAll('[data-cook]').forEach(b => { b.hidden = false; b.addEventListener('click', () => openCook(b.dataset.cook, b)); });

  // ---------- pause and play ----------
  const motionButtons = document.querySelectorAll('[data-motion]');
  const setPlaying = on => { playing = on; dirty = true; motionButtons.forEach(b => { b.textContent = on ? 'Pause' : 'Play'; }); };
  motionButtons.forEach(b => b.addEventListener('click', () => setPlaying(!playing)));
  calm.addEventListener('change', () => setPlaying(!calm.matches));
  setPlaying(playing);
  hero.querySelector('.beach-bar').hidden = false;

  // ---------- drag the beach, tap the food ----------
  let dragging = false, grab = null;
  const dishAt = e => {
    const x = (e.clientX - cam.fx) / cam.s + cam.x, y = (e.clientY - cam.fy) / cam.s + cam.y;
    if (Math.abs(x - STATION.x) < 125 && y > STATION.y - 40 && y < STATION.y + 80) return 'smash-burger'; // it is what's on the grill
    return spots.find(q => Math.abs(q.x - x) < 34 && y > q.y - 62 && y < q.y + 24)?.id ?? null;
  };
  const onControl = e => e.target.closest('a, button');
  hero.addEventListener('pointerdown', e => { if (!onControl(e) && e.button === 0) grab = { x: e.clientX, from: cam.x, id: e.pointerId }; });
  hero.addEventListener('pointermove', e => {
    if (grab && (dragging || Math.abs(e.clientX - grab.x) > 7)) {
      if (!dragging) { dragging = true; hero.setPointerCapture(grab.id); }
      const half = beach.clientWidth / 2 / cam.s;
      pan = clamp(grab.from - (e.clientX - grab.x) / cam.s, half, WORLD.w - half);
      dirty = true;
    } else if (!grab && e.pointerType === 'mouse') {
      const over = onControl(e) ? null : dishAt(e);
      if (over !== hot) { hot = over; hero.style.cursor = over ? 'pointer' : ''; dirty = true; }
    }
  });
  const release = e => {
    if (e.type === 'pointerup' && grab && !dragging) { const id = dishAt(e); if (id) openCook(id); }
    grab = null; dragging = false;
  };
  hero.addEventListener('pointerup', release);
  hero.addEventListener('pointercancel', release);

  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  addEventListener('resize', () => { dirty = true; });

  // ---------- frame loop ----------
  let last = performance.now(), drawn = 0, slow = 0, frames = 0, moving = false;
  function frame(now) {
    requestAnimationFrame(frame);
    const gap = now - last, dt = Math.min(gap / 1000, 0.1);
    last = now;
    if (playing) T += dt;
    else if (!dirty) return;

    // On a slow device, draw fewer pixels rather than fewer frames.
    if (playing && gap < 500) {
      slow += gap; frames++;
      if (frames === 45) { if (slow / frames > 27 && quality > 0.55) quality *= 0.85; slow = frames = 0; }
    }

    // Behind the cards the beach needs fewer frames than when it is the main thing.
    const front = cooking || moving || dirty || hero.getBoundingClientRect().bottom > 120;
    if (!front && now - drawn < 40) return;
    const size = fit(beach, 2.4e6);
    if (!size) return;
    drawn = now; dirty = false;
    moving = moveCamera(size.w, size.h, dt);
    ctx.setTransform(size.ratio, 0, 0, size.ratio, 0, 0);
    drawBeach(ctx, size.w, size.h, cam, T, { spots, show: cooking && stage, hot });
    if (!cooking) onScreen.forEach((since, canvas) => drawCard(canvas, since));
  }
  requestAnimationFrame(frame);
}
