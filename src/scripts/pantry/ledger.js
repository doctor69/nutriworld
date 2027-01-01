// The pantry's arithmetic. The ledger is a list of dated events, and the stock on
// any day is worked out by replaying them over the meal plan. Nothing is stored
// as "today's stock", so a late correction just falls into place.
//
//   { v: 1,
//     plans:  [{ from: '2027-01-04', week: {...} }],   the plan as it was from that day
//     items:  { powder: { g: 31 } },                   sizes from labels, or private items
//     shops:  { names: ['Shop'], of: { eggs: 'Shop' }, optional: { tofu: 'why' } },
//                                                      where each thing is bought, the shop
//                                                      with the ticked list first
//     events: [{ date, type, ... }] }
//
//   count    { stock: { eggs: '9' }, eaten: ['Snack'] }  what is there now. `eaten` names
//                                                        that day's meals already had
//   buy      { store, order, bought, stock }             a purchase; no date until it arrives
//   add, use { stock, note }                             anything else gained or eaten
//   made     { batch, gives }                            a batch of yogurt, dip or pudding
//   skip     { slot }                                    a slot, or 'all' for the day
//   swap     { slot, name, uses }                        a different meal in that slot
//
// Each day's meals come off when the day is over. Amounts are text: "9", "430g",
// "430g-45g" (less the jar), "15oz", "2 packs", "3*14oz", and a final ~ for a guess.
import { BATCHES, FOOD_USE, ITEMS } from '../../data/pantryItems.js';

export const SLOTS = ['First meal', 'Snack', 'Dinner', 'Sweet'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const LOOK_AHEAD = 28;
export const SHOP_DAYS = 7; // the shopping list covers today and this many days after it
const OUNCE = 28.35;
const tidy = (n) => Math.round(n * 1e4) / 1e4;

// Dates are 'YYYY-MM-DD' text and only ever moved in UTC, so clock changes can't add a day.
export const today = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
const utc = (date) => new Date(`${date}T00:00:00Z`);
export const addDays = (date, n) => new Date(utc(date).getTime() + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
export const weekday = (date) => DAYS[utc(date).getUTCDay()];
export const isDate = (s) => /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(+utc(s)) && utc(s).toISOString().startsWith(s);

// What a list of plan foods takes off the shelf.
export function usesOf(foods) {
  const uses = {};
  for (const [food, qty] of foods) {
    if (!(food in FOOD_USE)) throw new Error(`The pantry does not know the food "${food}"`);
    for (const [id, n] of Object.entries(FOOD_USE[food] ?? {})) uses[id] = tidy((uses[id] ?? 0) + n * qty);
  }
  return uses;
}
export const planWeek = (planItems) => Object.fromEntries(planItems.map((d) => [d.name, d.meals.map(({ slot, name, items }) => ({ slot, name, uses: usesOf(items) }))]));

export const itemsOf = (ledger) => {
  const all = { ...ITEMS };
  for (const [id, more] of Object.entries(ledger.items ?? {})) all[id] = { group: 'Cupboard', unit: 'piece', units: 'pieces', ...all[id], ...more };
  return all;
};

// Text amount to the item's own units. `est` says a guessed weight or a ~ was involved.
export function amount(text, item) {
  const raw = String(text).trim();
  let est = !!item.rough, n = 0;
  const body = raw.replace(/~$/, () => { est = true; return ''; }).replace(/\s+/g, '').toLowerCase();
  if (!/^[+-]?[^+-]+([+-][^+-]+)*$/.test(body)) throw new Error(`Can't read the amount "${raw}"`);
  for (const [, sign, part] of body.matchAll(/([+-]?)([^+-]+)/g)) {
    const m = part.match(/^(?:(\d+(?:\.\d+)?)\*)?(\d+(?:\.\d+)?|\.\d+)(g|kg|oz|lb|packs?)?$/);
    if (!m) throw new Error(`Can't read the amount "${raw}"`);
    const [, times = 1, value, unit] = m;
    let one = 1;
    if (unit?.startsWith('pack')) {
      if (!item.pack) throw new Error(`No pack size is known for ${item.name}`);
      one = item.pack;
      if (item.guess && item.unit === 'g') est = true;
    } else if (unit) {
      if (!item.g) throw new Error(`${item.name} is counted in ${item.units}, not weighed`);
      one = { g: 1, kg: 1000, oz: OUNCE, lb: OUNCE * 16 }[unit] / item.g;
      if (item.guess && item.unit !== 'g') est = true;
    }
    n += (sign === '-' ? -1 : 1) * times * value * one;
  }
  if (n < -1e-9) throw new Error(`"${raw}" comes to less than nothing`);
  return { n: tidy(Math.max(n, 0)), est };
}

const planOn = (ledger, date) => (ledger.plans.filter((p) => p.from <= date).at(-1) ?? ledger.plans[0]).week[weekday(date)];

// The day's meals after any swaps and skips. The last word on a slot wins.
export function mealsOn(ledger, date) {
  const meals = planOn(ledger, date).map((m) => ({ ...m }));
  for (const e of ledger.events) {
    if (e.date !== date) continue;
    for (const m of meals) {
      if (e.type === 'skip' && (e.slot === 'all' || e.slot === m.slot)) Object.assign(m, { skipped: true, uses: {} });
      if (e.type === 'swap' && e.slot === m.slot) Object.assign(m, { skipped: false, swapped: true, name: e.name, uses: e.uses });
    }
  }
  return meals;
}

// Runs the ledger from its first event up to the start of `date`, plus that day's
// own events. Returns the stock, and for each item the meals of that day it has
// already been counted after.
function replay(ledger, date) {
  const items = itemsOf(ledger);
  const stock = {};
  let done = {};
  const need = (id) => items[id] ?? (() => { throw new Error(`The pantry does not know "${id}"`); })();
  const gain = (id, { n, est }) => {
    const had = stock[id] ?? { n: 0, est: false };
    stock[id] = { n: tidy(had.n + n), est: (had.n > 0 && had.est) || est };
  };
  const lose = (id, n) => { if (stock[id]) stock[id].n = tidy(Math.max(stock[id].n - n, 0)); };
  const dated = ledger.events.filter((e) => e.date && e.date <= date);
  const start = dated.reduce((a, e) => (e.date < a ? e.date : a), date);

  for (let day = start; day <= date; day = addDays(day, 1)) {
    done = {};
    for (const e of dated) {
      if (e.date !== day) continue;
      if (e.type === 'count') for (const [id, text] of Object.entries(e.stock)) { stock[id] = amount(text, need(id)); done[id] = e.eaten ?? []; }
      if (e.type === 'buy' || e.type === 'add') for (const [id, text] of Object.entries(e.stock)) gain(id, amount(text, need(id)));
      if (e.type === 'use') for (const [id, text] of Object.entries(e.stock)) lose(id, amount(text, need(id)).n);
      if (e.type === 'made') {
        for (const [id, n] of Object.entries(BATCHES[e.batch].uses)) lose(id, n * (e.times ?? 1));
        gain(e.batch, e.gives ? amount(e.gives, need(e.batch)) : { n: BATCHES[e.batch].makes * (e.times ?? 1), est: true });
      }
    }
    if (day < date) for (const [id, n] of Object.entries(dayUse(ledger, day, done))) lose(id, n);
  }
  return { items, stock, done };
}

// What the day's meals still take, leaving out the ones an item was counted after.
function dayUse(ledger, day, done = {}) {
  const sum = {};
  for (const m of mealsOn(ledger, day)) for (const [id, n] of Object.entries(m.uses)) if (!done[id]?.includes(m.slot)) sum[id] = tidy((sum[id] ?? 0) + n);
  return sum;
}

// What to buy so the coming days are covered. Something on its way counts as here.
// A dish that runs short asks for its ingredients instead of itself.
function shoppingFor(ledger, { items, stock, ahead, coming }) {
  const have = {};
  for (const [id, { n }] of Object.entries(stock)) have[id] = n;
  for (const e of coming) for (const [id, text] of Object.entries(e.stock)) have[id] = (have[id] ?? 0) + amount(text, items[id]).n;

  const days = ahead.slice(0, SHOP_DAYS + 1).map(({ day, uses }) => ({ day, uses: { ...uses } }));
  const dishes = {};
  for (const [dish, { uses: parts, makes }] of Object.entries(BATCHES)) {
    let left = have[dish] ?? 0;
    for (const { uses } of days) {
      left -= uses[dish] ?? 0;
      delete uses[dish];
      for (; left < -1e-6; left += makes) for (const [id, n] of Object.entries(parts)) {
        uses[id] = (uses[id] ?? 0) + n;
        (dishes[id] ??= new Set()).add(dish);
      }
    }
  }

  const { names = [], of = {}, optional = {} } = ledger.shops ?? {};
  const rows = [...new Set(days.flatMap(({ uses }) => Object.keys(uses)))].flatMap((id) => {
    let left = have[id] ?? 0, short = null;
    for (const { day, uses } of days) { left -= uses[id] ?? 0; if (left < -1e-6) short ??= day; }
    return short ? [{
      id, item: items[id], need: tidy(-left), short, n: have[id] ?? 0, est: !!stock[id]?.est, counted: id in stock,
      dishes: [...(dishes[id] ?? [])], direct: ahead.slice(0, SHOP_DAYS + 1).some(({ uses }) => uses[id]), shop: of[id] ?? null, optional: optional[id] ?? null,
      // The newest entry that changed how much there is. A tick made before it is stale.
      entry: ledger.events.reduce((a, e) => (['count', 'buy', 'add'].includes(e.type) && id in e.stock ? Math.max(a, e.id ?? 0) : a), 0),
    }] : [];
  });
  rows.sort((a, b) => !!a.optional - !!b.optional || a.short.localeCompare(b.short) || a.item.name.localeCompare(b.item.name));
  return [...names, null].map((name) => ({ name, rows: rows.filter((r) => (names.includes(r.shop) ? r.shop : null) === name) })).filter((s) => s.rows.length);
}

// Everything the page shows for one day.
export function pantryOn(ledger, date) {
  const { items, stock, done } = replay(ledger, date);
  const ahead = Array.from({ length: LOOK_AHEAD }, (_, i) => { const day = addDays(date, i); return { day, uses: dayUse(ledger, day, i ? {} : done) }; });
  const rows = Object.entries(stock).map(([id, { n, est }]) => {
    let left = n, short = null, used = false;
    const week = [];
    for (const { day, uses } of ahead) {
      const want = uses[id] ?? 0;
      if (want) used = true;
      const ok = left + 1e-6 >= want;
      if (!ok && !short) short = day;
      left = Math.max(left - want, 0);
      if (week.length < 7) week.push({ day, want, ok });
    }
    const days = short ? daysBetween(date, short) : null;
    const state = !used ? 'idle' : days === null ? 'fine' : n === 0 ? 'out' : days <= 3 ? 'soon' : 'fine';
    const makes = Object.entries(BATCHES).filter(([, b]) => b.uses[id]).map(([dish, b]) => ({ dish: items[dish].name, times: Math.floor(n / b.uses[id] + 1e-6) }));
    return { id, item: items[id], n, est, used, short, days, state, week, makes };
  });
  const order = (r) => (r.days === null ? 999 : r.days);
  rows.sort((a, b) => order(a) - order(b) || a.item.name.localeCompare(b.item.name));
  const wanted = new Set(ahead.flatMap(({ uses }) => Object.keys(uses)));
  const coming = ledger.events.filter((e) => e.type === 'buy' && e.bought <= date && (!e.date || e.date > date));
  return {
    date, rows,
    shopping: shoppingFor(ledger, { items, stock, ahead, coming }),
    meals: mealsOn(ledger, date),
    todayUses: ahead[0].uses,
    uncounted: [...wanted].filter((id) => !stock[id]).map((id) => items[id].name).sort(),
    coming,
    recent: ledger.events.filter((e) => e.date && e.date <= date).map((e, i) => ({ e, i })).sort((a, b) => b.e.date.localeCompare(a.e.date) || b.i - a.i).map(({ e }) => e),
  };
}

// One purchase counts once: the same item in the same order from the same store.
// Where either slip has no order number, the same store, day and item will do.
const plain = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
export const alreadyBought = (ledger, { store, order, bought, id }) => ledger.events.find((e) =>
  e.type === 'buy' && plain(e.store) === plain(store) && id in e.stock && (order && e.order ? plain(e.order) === plain(order) : e.bought === bought));
