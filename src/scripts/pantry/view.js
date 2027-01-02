// The pantry page as HTML. The ledger's words are escaped before they join it.
import { GROUPS, ITEMS } from '../../data/pantryItems.js';
import { SHOP_DAYS, addDays, itemsOf, pantryOn } from './ledger.js';
import { brief, dayLetter, eventWords, lasts, left, longDay, qty, shortDay, toBuy } from './words.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const list = (names) => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

const strip = (r) => `<span class="p-week" aria-hidden="true">${r.week.map((d) => `<i class="${d.want ? (d.ok ? 'on' : 'no') : ''}">${dayLetter(d.day)}</i>`).join('')}</span>`;

const line = (r) => `<div><b>${esc(r.item.name)}</b><span class="p-left">${esc(left(r))}</span></div>`;
const makeRow = (r, buys) => {
  const first = buys.filter((b) => b.dishes.includes(r.id)).map((b) => b.item.name.toLowerCase());
  return `<li>${line(r)}<p>${esc(`${r.days === 0 ? 'Not enough for today' : `Short on ${shortDay(r.short)}`}. Make a batch${first.length ? `, after buying ${list(first)}` : ''}`)}</p></li>`;
};

// One thing to buy: why, and how much covers the days ahead.
const why = (b, date) => [
  `${b.n === 0 && b.counted ? 'None left, needed' : b.counted ? 'Short' : 'Needed'} ${b.short === date ? 'today' : `${b.n === 0 ? '' : 'on '}${shortDay(b.short)}`}`,
  b.n > 0 && `you have ${b.est ? 'about ' : ''}${qty(b.n, b.item)}`,
  b.dishes.length && `${b.direct ? 'also ' : ''}for ${list(b.dishes.map((d) => brief(ITEMS[d].name)))}`,
].filter(Boolean).join(', ');
const notes = (b) => [!b.counted && 'Not counted yet, so check at home first', b.optional && `Optional: ${b.optional}`].filter(Boolean).map((t) => `<small>${esc(t)}</small>`).join('');
const tickRow = (b, date) => `<li><label><input type="checkbox" data-tick="${esc(b.id)}" data-entry="${b.entry}" /><span><b>${esc(b.item.name)}</b><small>${esc(why(b, date))}</small>${notes(b)}</span><em>${esc(toBuy(b.need, b.item))}</em></label></li>`;
const plainRow = (b, date) => `<li><div><b>${esc(b.item.name)}</b><em>${esc(toBuy(b.need, b.item))}</em></div><small>${esc(why(b, date))}</small>${notes(b)}</li>`;
// The first shop is the one they walk round, so its list can be ticked off.
function shopHtml([first, ...rest], date) {
  if (!first) return '';
  return `<section class="p-shop"><h2>${esc(first.name ?? 'To buy')}${first.name ? ' list' : ''} <span id="p-ticked" role="status"></span></h2>
      <p class="p-note">What runs short by ${shortDay(addDays(date, SHOP_DAYS))}, and the least that covers it. Ticks stay on this device. Send Claude the receipt to update the stock.</p>
      <ul>${first.rows.map((b) => tickRow(b, date)).join('')}</ul></section>
    ${rest.map((s) => `<section class="p-shop"><h2>${esc(s.name ?? 'No shop set')}</h2><ul>${s.rows.map((b) => plainRow(b, date)).join('')}</ul></section>`).join('')}`;
}
// Something the plan never uses: only its amount matters.
const extra = (r) => !r.used && !r.makes.length;
const row = (r) => `<li class="${r.state}">${line(r)}${extra(r) ? '' : `<p>${esc(lasts(r).replace(/^./, (c) => c.toUpperCase()))}</p>`}${r.used ? strip(r) : ''}</li>`;

// `old` says this is the backup copy, which can be behind.
export function pantryHtml(ledger, date, { old } = {}) {
  const view = pantryOn(ledger, date);
  const items = itemsOf(ledger);
  const buys = view.shopping.flatMap((s) => s.rows);
  const make = view.rows.filter((r) => r.item.dish && r.days !== null && r.days <= SHOP_DAYS);
  const title = !view.rows.length ? 'Nothing counted yet'
    : !buys.length && !make.length ? `Nothing to buy for the next ${SHOP_DAYS} days`
    : [buys.length && `${buys.length} to buy`, make.length && `${make.length} to make`].filter(Boolean).join(' and ') + ' this week';
  const groups = [...new Set([...GROUPS, ...view.rows.map((r) => r.item.group)])];
  const est = view.rows.some((r) => r.est);

  return `<header class="p-top"><div>
    <p>${longDay(date)}</p>
    <h1>${title}</h1>
    ${make.length ? `<ul class="p-soon">${make.map((r) => makeRow(r, buys)).join('')}</ul>` : ''}
  </div></header>
  <div class="p-body">
    ${old ? '<p class="p-old" role="status">The newest stock could not be reached, so this is an older copy. Later changes are missing here.</p>' : ''}
    ${shopHtml(view.shopping, date)}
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
