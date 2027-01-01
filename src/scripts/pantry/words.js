// Turns the pantry's numbers into words.
const FRACTIONS = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
const number = (n) => {
  const q = Math.round(n * 4) / 4;
  const whole = Math.floor(q), part = FRACTIONS[q - whole] ?? '';
  return q === 0 && n > 0 ? 'under ¼' : whole || !part ? `${whole}${part}` : part;
};

export function qty(n, item) {
  if (item.unit === 'g') return n >= 1000 ? `${(n / 1000).toFixed(2).replace(/0$/, '')} kg` : `${Math.round(n)} g`;
  // "3 × ¼ cup" reads better than "3 ¼ cups".
  if (/^[¼⅓½¾]/.test(item.unit)) return `${number(n)} × ${item.unit}`;
  return `${number(n)} ${n > 0 && n <= 1 ? item.unit : item.units}`;
}
// How much to buy, rounded up. Shops don't sell half an avocado, and "1½ cups"
// is easier to shop for than "6 × ¼ cup".
export function toBuy(n, item) {
  if (item.unit === 'g') return `${Math.ceil(n / 10) * 10} g`;
  const cups = { '¼ cup': 0.25, 'half-cup': 0.5 }[item.unit];
  const whole = Math.ceil(n - 1e-6);
  return cups ? `${number(whole * cups)} ${whole * cups > 1 ? 'cups' : 'cup'}` : qty(whole, item);
}
// Dishes carry their serving size in the name, which would clutter a sentence.
export const brief = (name) => name.replace(/ \(.*\)$/, '').toLowerCase();
export const left = (r) => (r.n === 0 ? 'None' : `${r.est ? 'about ' : ''}${qty(r.n, r.item)}`);

const show = (date, opts) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...opts });
export const shortDay = (date) => show(date, { weekday: 'short', month: 'short', day: 'numeric' });
export const longDay = (date) => show(date, { weekday: 'long', month: 'long', day: 'numeric' });
export const dayLetter = (date) => show(date, { weekday: 'short' }).slice(0, 2);

export function lasts(r) {
  if (r.state === 'idle') {
    const m = r.makes.filter((x) => x.times > 0);
    return r.makes.length ? (m.length ? `enough for ${m.map((x) => `${x.times} ${x.times > 1 ? 'batches' : 'batch'} of ${brief(x.dish)}`).join(' or ')}` : `not enough for a batch of ${r.makes.map((x) => brief(x.dish)).join(' or ')}`) : 'not in the plan';
  }
  if (r.days === null) return 'lasts 4 weeks or more';
  if (r.days === 0) return r.n === 0 ? 'needed today' : 'not enough for today';
  const d = `${r.days} ${r.days === 1 ? 'day' : 'days'}`;
  return r.n === 0 ? `needed ${shortDay(r.short)}` : `lasts about ${d}, short on ${shortDay(r.short)}`;
}
const amounts = (stock, items) => Object.entries(stock).map(([id, text]) => `${brief(items[id]?.name ?? id)} ${String(text).replace(/~$/, ' (estimate)').replace(/(\d)\*/g, '$1 × ').replace(/-/g, ' less ')}`).join(', ');
export function eventWords(e, items) {
  const note = e.note ? ` (${e.note})` : '';
  if (e.type === 'count') return `Counted ${amounts(e.stock, items)}`;
  if (e.type === 'buy') return `${e.store}: ${amounts(e.stock, items)}`;
  if (e.type === 'add') return `Added ${amounts(e.stock, items)}${note}`;
  if (e.type === 'use') return `Used ${amounts(e.stock, items)}${note}`;
  if (e.type === 'made') return `Made ${brief(items[e.batch].name)}`;
  if (e.type === 'skip') return e.slot === 'all' ? 'Skipped the whole day' : `Skipped ${e.slot.toLowerCase()}`;
  return `Swapped ${e.slot.toLowerCase()} for ${e.name}`;
}
