// Small page behaviours. Pages change without a reload, so each one sets itself
// up again whenever a page arrives and does nothing on pages it isn't for.
import { navigate } from 'astro:transitions/client';

const all = (q, from = document) => [...from.querySelectorAll(q)];
const store = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }, // storage can be blocked
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },
};

/** Buttons that show only some of the cards on a page. */
function filters() {
  const bar = document.querySelector('.filters');
  if (!bar) return;
  const buttons = all('.filter-btn', bar), cards = all('[data-tags]'), count = bar.querySelector('[data-count]');
  const show = tag => {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === tag)));
    cards.forEach(c => { c.hidden = tag !== 'all' && !c.dataset.tags.split(' ').includes(tag); });
    if (count) count.textContent = `Showing ${cards.filter(c => !c.hidden).length} of ${cards.length}`;
  };
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.filter)));
  const asked = new URLSearchParams(location.search).get('show'); // recipes?show=plan
  show(buttons.some(b => b.dataset.filter === asked) ? asked : 'all');
}

/** The ticks on the shopping list are kept in this browser. */
function shopping() {
  const KEY = 'nutriworld-shopping-list', boxes = all('#shopping input[type=checkbox]');
  if (!boxes.length) return;
  const saved = store.get(KEY);
  if (Array.isArray(saved)) boxes.forEach(b => { b.checked = saved.includes(b.dataset.item); });
  const save = () => store.set(KEY, boxes.filter(b => b.checked).map(b => b.dataset.item));
  boxes.forEach(b => b.addEventListener('change', save));
  document.getElementById('clear-list').addEventListener('click', () => { boxes.forEach(b => { b.checked = false; }); save(); });
}

/** Up and down arrows move through the menu on the home page. */
function menu() {
  const links = all('.beach-menu a');
  links.forEach((a, i) => a.addEventListener('keydown', e => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) { e.preventDefault(); links[(i + step + links.length) % links.length].focus(); }
  }));
}

/** The recipes moved from the meal plan to the recipes page; old links still work. */
function oldLinks() {
  const id = location.hash.slice(1), beach = document.getElementById('beach');
  if (document.getElementById('week') && id && beach.dataset.dishes.split(' ').includes(id)) navigate(`${beach.dataset.recipes}#${id}`, { history: 'replace' });
}

// ---------- the latest news on the home page, kept for 6 hours ----------
const FEEDS = [
  { url: 'https://www.sciencedaily.com/rss/health_medicine/nutrition.xml', label: 'ScienceDaily' },
  { url: 'https://www.nih.gov/news-events/news-releases/rss.xml', label: 'NIH' },
  { url: 'https://www.who.int/feeds/entity/news/en/rss.xml', label: 'WHO' },
];
const NEWS_KEY = 'nutriworld_news_v3', NEWS_FOR = 6 * 60 * 60 * 1000;
const plain = html => new DOMParser().parseFromString(html ?? '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim();

async function fetchFeed({ url, label }) {
  const res = await fetch('https://api.rss2json.com/v1/api.json?count=4&rss_url=' + encodeURIComponent(url));
  const data = await res.json();
  if (data.status !== 'ok' || !data.items) return [];
  return data.items.slice(0, 4).map(i => ({ title: i.title ?? '', link: i.link ?? '', pubDate: i.pubDate ?? '', desc: plain(i.description || i.content).slice(0, 140) + '…', source: label }));
}

async function news() {
  const grid = document.getElementById('news-grid');
  if (!grid) return;
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text ?? '' });
  const render = (items, ts) => {
    grid.replaceChildren(...items.filter(i => /^https?:/.test(i.link)).map(i => {
      const card = Object.assign(el('a', 'news-card'), { href: i.link, target: '_blank', rel: 'noopener noreferrer' });
      const date = new Date(i.pubDate);
      card.append(el('span', 'news-source', i.source), el('h3', 'news-title', plain(i.title)), el('p', 'news-desc', plain(i.desc)),
        el('span', 'news-date', isNaN(date) ? '' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })));
      return card;
    }));
    const mins = Math.round((Date.now() - ts) / 60000);
    document.getElementById('news-timestamp').textContent = mins < 2 ? 'Just updated' : `Updated ${mins < 60 ? `${mins} min` : `${Math.round(mins / 60)} hr`} ago`;
  };
  const kept = store.get(NEWS_KEY);
  if (kept?.items?.length && Date.now() - kept.ts < NEWS_FOR) return render(kept.items, kept.ts);
  const results = await Promise.allSettled(FEEDS.map(fetchFeed));
  const items = results.flatMap(r => r.value ?? []).filter(i => i.title).sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate)).slice(0, 6);
  if (!items.length) { grid.hidden = true; document.getElementById('news-error').hidden = false; return; }
  store.set(NEWS_KEY, { items, ts: Date.now() });
  render(items, Date.now());
}

// Seven quick taps on the footer logo open the login page.
function lantern() {
  const logo = document.querySelector('.footer-logo');
  if (!logo) return;
  let n = 0, t = 0;
  logo.addEventListener('click', () => {
    const now = Date.now();
    n = now - t < 900 ? n + 1 : 1;
    t = now;
    if (n >= 7) { n = 0; location.href = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/lantern/`; }
  });
}

document.addEventListener('astro:page-load', () => { lantern(); filters(); shopping(); menu(); oldLinks(); news(); });
