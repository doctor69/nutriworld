// Runs the beach behind the whole site. The canvas stays while pages change, so
// going to another page moves the view to another part of the same beach. This
// also animates the food on the cards and runs the step-by-step cooking view.
import { navigate } from 'astro:transitions/client';
import { at, box, clamp, hop, mix, oval } from './draw.js';
import { addDish, dishes } from './food.js';
import { STEP_SECONDS, drawStep } from './cook.js';
import { STATION, WORLD, drawBeach, tableSpots } from './beach.js';
import { drawSight, placeFor } from './landmarks.js';

const HOP_SECONDS = 3.4;   // the finished dish hops on its card
const CARD_STEP = 2.8;     // then each step plays, faster than in the cooking view
// Milliseconds between drawings. Moving the view gets every frame the screen has.
const PACE = { beach: 30, beachBehindCards: 62, cards: 30 };
const MOTION_KEY = 'nutriworld-motion';
const $ = id => document.getElementById(id);
const root = document.documentElement;

const beach = $('beach');
const ctx = beach?.getContext('2d');
if (ctx?.roundRect) start(); // very old browser: the pages still work without the scene

function start() {
  const spots = tableSpots(beach.dataset.dishes.split(' '));
  const recipesUrl = beach.dataset.recipes;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let saved = null;
  try { saved = localStorage.getItem(MOTION_KEY); } catch {}
  let playing = saved ? saved === 'on' : !calm.matches;
  let T = 5;                      // scene clock, stops while paused
  let quality = 1;
  let dirty = true;               // something changed that a paused scene must show
  let cooking = null;             // { recipe, step, since }
  let hot = null;                 // dish under the pointer
  let pan = null;                 // where the person dragged the view to
  let peek = null;                // the part of the beach a menu item points to
  let page = { stops: [], recipes: {} };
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
  // A place on the beach, written in the page as data-view="x y zoom sway"
  const view = text => { const [x, y, zoom = 1, sway = 0] = text.split(' ').map(Number); return { x, y, zoom, sway }; };

  function target(w, h) {
    const base = Math.max(h / WORLD.h, w / WORLD.w);
    if (cooking && !page.dialog.open) return { ...cam, base }; // the ring is closing
    if (cooking) {
      // The part of the screen the instructions leave free
      const { dialog } = page;
      const beside = dialog.offsetWidth < w - 10;
      const fw = beside ? w - dialog.offsetWidth - (w - dialog.offsetLeft - dialog.offsetWidth) : w;
      const fh = beside ? Math.min(h, innerHeight) : Math.min(h, innerHeight) - dialog.offsetHeight + 20;
      if (cooking.place) {
        // Far enough back to see the famous sight above the food
        const s = Math.min(fw / 380, fh / 610, 1.6);
        return { x: STATION.x, y: 960 - fh / 2 / s, s, base, fx: fw / 2, fy: fh / 2 };
      }
      const s = Math.min(fw / 330, fh / 300, 1.9);
      // Keep the grill's feet at the bottom, so spare height shows the umbrella and the sea
      return { x: STATION.x, y: Math.min(STATION.y - 58, 955 - fh / 2 / s), s, base, fx: fw / 2, fy: fh / 2 };
    }
    let here = page.stops[0] ?? { x: 1200, y: 500, zoom: 1, sway: 0 }, first = true;
    for (const stop of page.stops.slice(1)) if (stop.el.getBoundingClientRect().top < h * 0.45) { here = stop; first = false; }
    if (peek) here = peek;
    const s = base * here.zoom;
    let x = here.x;
    if (!peek) {
      // The first screen looks around by itself; further down, scrolling moves the view
      if (first) x = pan ?? x + Math.sin(T * 0.09 - 0.45) * here.sway * (w / s < 1500 ? 1 : 0.2);
      else x += Math.sin(scrollY / 1500) * here.sway;
    }
    const hw = w / 2 / s, hh = h / 2 / s;
    return { x: clamp(x, hw, WORLD.w - hw), y: clamp(here.y, hh, WORLD.h - hh), s, base, fx: w / 2, fy: h / 2 };
  }

  // Teleporting: a ring closes over the view, the beach changes, the ring opens.
  const RING = 0.45; // seconds each way
  let ring = null;   // { since, there } where `there` puts us on the other beach
  const teleport = there => {
    if (!playing || calm.matches) { there(); cam.ready = false; dirty = true; return; }
    ring?.there?.();
    ring = { since: T, there };
  };
  function drawRing(w, h) {
    const t = T - ring.since;
    if (t >= RING && ring.there) { ring.there(); ring.there = null; }
    if (t >= RING * 2) { ring = null; return; }
    const k = t < RING ? 1 - t / RING : (t - RING) / RING, r = k * k * Math.hypot(w, h) * 0.62;
    ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.arc(cam.fx, cam.fy, r, 0, Math.PI * 2, true); ctx.fillStyle = '#FFC93C'; ctx.fill();
    ctx.beginPath(); ctx.arc(cam.fx, cam.fy, r + 7, 0, Math.PI * 2); ctx.lineWidth = 14; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  }

  function moveCamera(w, h, dt) {
    const to = target(w, h);
    // On a long flight, pull back to show the beach on the way
    const far = clamp((Math.hypot(to.x - cam.x, to.y - cam.y) - 200) / 700);
    if (cam.ready && !cooking && !dragging) to.s = Math.max(to.base, to.s * (1 - 0.4 * far));
    const k = playing && cam.ready ? 1 - Math.exp(-dt * (dragging ? 14 : 3)) : 1;
    const from = { ...cam };
    cam.base = to.base;
    for (const key of ['x', 'y', 'fx', 'fy']) cam[key] += (to[key] - cam[key]) * k;
    cam.s = cam.ready ? cam.s * (to.s / cam.s) ** k : to.s;
    cam.ready = true;
    return Math.abs(cam.x - from.x) + Math.abs(cam.y - from.y) > 0.6 || Math.abs(cam.s / from.s - 1) > 0.0005;
  }

  // ---------- food on the cards ----------
  const onScreen = new Map(); // canvas -> clock when it came into view
  const watcher = new IntersectionObserver(entries => {
    for (const e of entries) e.isIntersecting ? onScreen.set(e.target, T) : onScreen.delete(e.target);
    dirty = true;
  }, { rootMargin: '40px' });

  function drawCard(canvas, since) {
    const size = fit(canvas, 6e5);
    if (!size) return;
    const { w, h, ratio } = size, c = canvas.getContext('2d');
    const recipe = page.recipes[canvas.dataset.recipe];
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.fillStyle = recipe ? mix(recipe.color, '#ffffff', 0.72) : '#A9E2F5';
    c.fillRect(0, 0, w, h);
    if (recipe) {
      oval(c, w / 2, h + 18, w * 0.75, 62, '#F6DDA3');
      const steps = recipe.play;
      const t = (T - since) % (HOP_SECONDS + steps.length * CARD_STEP);
      const place = placeFor(recipe.flag);
      if (place) at(c, w / 2, h - 34, () => drawSight(c, place.sight), { sx: Math.min(h / 250, w / 380), alpha: 0.5 });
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
    const { recipe, step, since } = cooking, steps = recipe.play;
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
    if (!page.recipes[id]) return navigate(`${recipesUrl}#${id}`); // the recipes live on their own page
    opener = from;
    const recipe = page.recipes[id], place = placeFor(recipe.flag);
    cooking = { recipe, step: 0, since: T, place: null };
    if (place) teleport(() => { if (cooking?.recipe === recipe) { cooking.place = place; cam.ready = false; } });
    $('cook-place').textContent = place ? `On a beach in ${place.country}, by ${place.name}` : '';
    $('cook-title').textContent = cooking.recipe.name;
    $('cook-dots').replaceChildren(...cooking.recipe.steps.map(() => node('i')));
    showStep(0);
    root.classList.add('cooking');
    if (!page.dialog.open) page.dialog.showModal();
  }
  const forward = () => showStep(cooking.step > cooking.recipe.steps.length ? 0 : cooking.step + 1);

  function setUpCooking(dialog) {
    dialog.addEventListener('close', () => {
      const was = cooking, home = () => { if (cooking === was) cooking = null; dirty = true; };
      if (cooking?.place) teleport(() => { home(); cam.ready = false; }); else home();
      root.classList.remove('cooking');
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
  }

  // A link to recipes#<id> goes straight to cooking that recipe.
  function cookFromAddress() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (page.recipes[id]) openCook(id, document.querySelector(`[data-cook="${id}"]`));
  }
  addEventListener('hashchange', cookFromAddress);
  document.addEventListener('click', e => {
    const id = e.target.closest?.('main a[href^="#"]')?.hash.slice(1);
    if (page.recipes[id]) { e.preventDefault(); openCook(id, e.target.closest('a')); }
  }, true);

  // ---------- pause and play ----------
  const setPlaying = on => {
    playing = on; dirty = true;
    root.classList.toggle('paused', !on);
    document.querySelectorAll('[data-motion]').forEach(b => { b.textContent = on ? 'Pause' : 'Play'; });
  };
  calm.addEventListener('change', () => setPlaying(!calm.matches));

  // ---------- drag the beach, tap the food ----------
  let dragging = false, grab = null;
  const dishAt = e => {
    const x = (e.clientX - cam.fx) / cam.s + cam.x, y = (e.clientY - cam.fy) / cam.s + cam.y;
    if (Math.abs(x - STATION.x) < 125 && y > STATION.y - 40 && y < STATION.y + 80) return 'smash-burger'; // it is what's on the grill
    return spots.find(q => Math.abs(q.x - x) < 34 && y > q.y - 62 && y < q.y + 24)?.id ?? null;
  };
  const onControl = e => e.target.closest('a, button');
  function setUpHero(hero) {
    hero.querySelector('.beach-bar').hidden = false;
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
  }

  // Pointing at a menu item shows its part of the beach before going there.
  function setUpMenu() {
    document.querySelectorAll('.beach-menu [data-peek]').forEach(a => {
      const look = () => { peek = view(a.dataset.peek); dirty = true; };
      const stop = () => { if (!leaving) { peek = null; dirty = true; } };
      a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') look(); });
      a.addEventListener('pointerleave', stop);
      a.addEventListener('focus', () => { if (a.matches(':focus-visible')) look(); });
      a.addEventListener('blur', stop);
    });
  }

  // ---------- moving between pages ----------
  let leaving = false;
  const wait = ms => new Promise(done => setTimeout(done, ms));
  document.addEventListener('astro:before-preparation', e => {
    const load = e.loader;
    leaving = true;
    page.dialog?.close();
    cooking = ring = null;
    root.classList.add('leaving');
    const place = e.sourceElement?.closest?.('[data-peek]')?.dataset.peek;
    if (place) { peek = view(place); dirty = true; } // set off while the page loads
    e.loader = () => Promise.all([load(), wait(calm.matches || !playing ? 0 : 220)]);
  });
  document.addEventListener('astro:after-swap', () => {
    if (playing && !calm.matches) root.classList.add('arriving');
    setTimeout(() => root.classList.remove('arriving'), 900);
  });

  function setUpPage() {
    leaving = false;
    peek = pan = hot = grab = null; dragging = false; dirty = true;
    watcher.disconnect(); onScreen.clear();
    const recipes = JSON.parse($('recipe-data')?.textContent ?? '[]');
    recipes.forEach((r, i) => { if (r.look && !dishes[r.id]) addDish(r.id, r.look, i); });
    page = {
      hero: $('beach-view'), dialog: $('cook'),
      recipes: Object.fromEntries(recipes.map(r => [r.id, r])),
      stops: [...document.querySelectorAll('main [data-view]')].map(el => ({ el, ...view(el.dataset.view) })),
    };
    if (page.hero) setUpHero(page.hero);
    if (page.dialog) setUpCooking(page.dialog);
    setUpMenu();
    document.querySelectorAll('.food-stage').forEach(el => watcher.observe(el));
    document.querySelectorAll('[data-motion]').forEach(b => b.addEventListener('click', () => {
      setPlaying(!playing);
      try { localStorage.setItem(MOTION_KEY, playing ? 'on' : 'off'); } catch {}
    }));
    setPlaying(playing);
    cookFromAddress();
  }
  document.addEventListener('astro:page-load', setUpPage);

  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  addEventListener('resize', () => { dirty = true; });

  // ---------- frame loop ----------
  // The browser stops calling this when the tab is hidden, so nothing runs then.
  let last = performance.now(), beachAt = 0, cardsAt = 0, slow = 0, frames = 0, moving = false;
  function frame(now) {
    requestAnimationFrame(frame);
    const gap = now - last;
    last = now;
    if (playing) T += Math.min(gap / 1000, 0.1);
    else if (!dirty) return;

    // On a slow device, draw fewer pixels rather than fewer frames.
    if (playing && gap < 500) {
      slow += gap; frames++;
      if (frames === 45) { if (slow / frames > 27 && quality > 0.55) quality *= 0.85; slow = frames = 0; }
    }

    const front = cooking || (page.hero?.getBoundingClientRect().bottom ?? 0) > 120;
    const pace = !playing || dragging || ring || (front && moving) ? 0 : front || moving ? PACE.beach : PACE.beachBehindCards;
    if (now - beachAt >= pace) {
      const size = fit(beach, 2.4e6);
      if (size) {
        moving = moveCamera(size.w, size.h, Math.min((now - beachAt) / 1000, 0.1));
        beachAt = now;
        ctx.setTransform(size.ratio, 0, 0, size.ratio, 0, 0);
        drawBeach(ctx, size.w, size.h, cam, T, { spots, show: cooking && stage, hot, place: cooking?.place });
        if (ring) drawRing(size.w, size.h);
      }
    }
    if (!cooking && (!playing || now - cardsAt >= PACE.cards)) {
      cardsAt = now;
      onScreen.forEach((since, canvas) => drawCard(canvas, since));
    }
    dirty = false;
  }
  requestAnimationFrame(frame);
}
