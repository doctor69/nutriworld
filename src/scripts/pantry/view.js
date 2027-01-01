// The pantry page as HTML. The ledger's words are escaped before they join it.
import { GROUPS } from '../../data/pantryItems.js';
import { itemsOf, pantryOn } from './ledger.js';
import { dayLetter, eventWords, lasts, left, longDay, shortDay } from './words.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const list = (names) => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

const strip = (r) => `<span class="p-week" aria-hidden="true">${r.week.map((d) => `<i class="${d.want ? (d.ok ? 'on' : 'no') : ''}">${dayLetter(d.day)}</i>`).join('')}</span>`;

const line = (r) => `<div><b>${esc(r.item.name)}</b><span class="p-left">${esc(left(r))}</span></div>`;
const batch = (r) => `Make a batch${r.lacking.length ? `, after buying ${esc(list(r.lacking).toLowerCase())}` : ''}`;
const soonRow = (r) => `<li>${line(r)}<p>${esc(r.days === 0 ? 'Not enough for today' : `Short on ${shortDay(r.short)}`)}${r.item.dish ? `. ${batch(r)}` : ''}</p></li>`;
// Something the plan never uses: only its amount matters.
const extra = (r) => !r.used && !r.makes.length;
const row = (r) => `<li class="${r.state}">${line(r)}${extra(r) ? '' : `<p>${esc(lasts(r).replace(/^./, (c) => c.toUpperCase()))}</p>`}${r.used ? strip(r) : ''}</li>`;

export function pantryHtml(ledger, date) {
  const view = pantryOn(ledger, date);
  const items = itemsOf(ledger);
  const soon = view.rows.filter((r) => r.state === 'out' || r.state === 'soon');
  const buy = soon.filter((r) => !r.item.dish).length, make = soon.length - buy;
  const title = !view.rows.length ? 'Nothing counted yet'
    : !soon.length ? 'You have enough for the next 3 days'
    : [buy && `${buy} to buy`, make && `${make} to make`].filter(Boolean).join(' and ') + ' soon';
  const groups = [...new Set([...GROUPS, ...view.rows.map((r) => r.item.group)])];
  const est = view.rows.some((r) => r.est);

  return `<header class="p-top"><div>
    <p>${longDay(date)}</p>
    <h1>${title}</h1>
    ${soon.length ? `<ul class="p-soon">${soon.map(soonRow).join('')}</ul>` : ''}
  </div></header>
  <div class="p-body">
    <section><h2>Today's meals</h2>
      <p class="p-note">They come off the stock at midnight. Tell Claude about a swap or a skip.</p>
      <ul class="p-meals">${view.meals.map((m) => `<li><span>${esc(m.slot)}</span><b>${esc(m.skipped ? 'Skipped' : m.name)}</b>${m.swapped ? '<em>Swapped</em>' : ''}</li>`).join('')}</ul>
    </section>
    ${view.coming.length ? `<section><h2>On the way</h2><ul class="p-log">${view.coming.map((e) => `<li><span>${esc(e.store)}, ordered ${shortDay(e.bought)}</span>${esc(Object.keys(e.stock).map((id) => items[id].name).join(', '))}</li>`).join('')}</ul></section>` : ''}
    ${groups.map((group) => {
    const rows = view.rows.filter((r) => r.item.group === group);
    const body = `<ul class="p-list">${rows.map(row).join('')}</ul>`;
    if (!rows.length) return '';
    return rows.every(extra) ? `<details><summary>${esc(group)} <span>${rows.length}</span></summary>${body}</details>` : `<section><h2>${esc(group)}</h2>${body}</section>`;
  }).join('')}
    ${view.rows.length ? `<p class="p-note p-key">The seven boxes are the next seven days: <i class="on">Mo</i> the plan uses it and you have enough, <i class="no">Mo</i> you run short.${est ? ' “About” marks an estimate.' : ''}</p>` : ''}
    ${view.uncounted.length ? `<section><h2>Not counted yet</h2><p class="p-note">${esc(list(view.uncounted))}.</p></section>` : ''}
    ${view.recent.length ? `<section><h2>Latest updates</h2><ul class="p-log">${view.recent.slice(0, 8).map((e) => `<li><span>${shortDay(e.date)}</span>${esc(eventWords(e, items))}</li>`).join('')}</ul></section>` : ''}
  </div>`;
}
