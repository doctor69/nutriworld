// The ticks on the shopping list. They stay on the device that made them. A tick
// goes when the item was restocked or recounted since, or after a week.
import { daysBetween } from './ledger.js';

const KEY = 'pantry-ticks';
const KEEP = 7;

// Saved ticks that still hold. `rows` are what the list shows now: { id, entry }.
export const keepTicks = (saved, rows, date) => Object.fromEntries(rows
  .filter(({ id, entry }) => saved?.[id]?.entry === entry && daysBetween(saved[id].on, date) <= KEEP)
  .map(({ id }) => [id, saved[id]]));

// Private browsing can refuse storage. The ticks then last until the page closes.
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
const write = (ticks) => { try { localStorage.setItem(KEY, JSON.stringify(ticks)); } catch { /* nothing to do */ } };

// Brings back the ticks after the page is drawn, and saves each new one.
export function wireTicks(root, date) {
  const boxes = [...root.querySelectorAll('[data-tick]')];
  if (!boxes.length) return;
  const rows = boxes.map((b) => ({ id: b.dataset.tick, entry: Number(b.dataset.entry) }));
  const ticks = keepTicks(read(), rows, date);
  const count = () => { root.querySelector('#p-ticked').textContent = `${boxes.filter((b) => b.checked).length} of ${boxes.length}`; };
  boxes.forEach((box, i) => {
    box.checked = rows[i].id in ticks;
    box.addEventListener('change', () => {
      if (box.checked) ticks[rows[i].id] = { entry: rows[i].entry, on: date }; else delete ticks[rows[i].id];
      write(ticks);
      count();
    });
  });
  write(ticks);
  count();
}
