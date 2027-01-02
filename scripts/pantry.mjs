// Keeps the pantry ledger. This repo is public: the ledger is plain text, so it
// stays outside the repo, and only the sealed copy (public/pantry.json) goes in.
// The page reads its stock from the pantry's server (see scripts/pantry-cloud.mjs).
// public/pantry.json is the backup for when that can't be reached.
//
//   node scripts/pantry.mjs <ledger> <command> [--date YYYY-MM-DD]
//
//   count eggs=9 peanutButter=430g-45g [--eaten "First meal,Snack" | none | all]
//   buy <purchase.json>                { store, order, bought, arrived, items: [{ item, amount }] }
//                                      (--again: a second slip that only looks the same)
//   arrived <store> <order>            a purchase that was still on its way (or send buy again with arrived)
//   add|use eggs=2 [--note "..."]      gained or eaten outside the plan
//   made yogurt [--gives 900g]         a batch of yogurt, cannoliDip or pudding
//   skip "Dinner" | skip all
//   swap "Dinner"                      to that day's alternate in the meal plan
//   swap "Dinner" --name "..." --foods paneer=2,oil=1       foods as in mealPlan.js
//   size powder g=31                   a size read from a label (g or pack)
//   (--counted yes|no: whether a same-day count already included what came in)
//   stores <stores.json>               which shop each item comes from, for the shopping list:
//                                      { labels: { key: name }, key: [items] or { item: ... }, optional: { item: why } }
//                                      The first label is the shop whose list gets ticked off.
//   shop                               prints the shopping list for that day, by shop
//   undo                               drops the newest entry
//   show                               prints the stock for that day
//   lock <code>                        saves the code from the page's set-up as public/pantry-key.json
//   seal                               writes public/pantry.json
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { planItems } from '../src/data/mealPlan.js';
import { BATCHES } from '../src/data/pantryItems.js';
import { SLOTS, addDays, alreadyBought, amount, isDate, itemsOf, pantryOn, planWeek, today, usesOf, weekday } from '../src/scripts/pantry/ledger.js';
import { left, lasts, shortDay, toBuy } from '../src/scripts/pantry/words.js';
import { codeToLock, seal } from '../src/scripts/pantry/box.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const { values: opt, positionals: [file, command, ...rest] } = parseArgs({
  allowPositionals: true,
  options: { again: { type: 'boolean' }, ...Object.fromEntries(['date', 'eaten', 'note', 'gives', 'name', 'foods', 'counted'].map((k) => [k, { type: 'string' }])) },
});
const fail = (text) => { console.error(text); process.exit(1); };
if (!file || !command) fail('Usage: pantry.mjs <ledger> <command>. The commands are listed at the top of the script.');
const path = resolve(file);
if (!relative(root, path).startsWith('..')) fail(`${file} is inside the public repo. Keep the ledger outside it.`);

const ledger = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : { v: 1, plans: [], items: {}, events: [] };
const now = today();
const date = opt.date ?? now;
if (!isDate(date)) fail(`"${date}" is not a date like 2027-01-04.`);
const pairs = (list) => Object.fromEntries(list.map((s) => { const at = s.indexOf('='); if (at < 1) fail(`Write "${s}" as item=amount.`); return [s.slice(0, at), s.slice(at + 1)]; }));
const stockFrom = (list) => {
  if (!list.length) fail('Name at least one item, like eggs=9.');
  const stock = pairs(list), items = itemsOf(ledger);
  for (const [id, text] of Object.entries(stock)) { if (!items[id]) fail(`No item is called "${id}". Known: ${Object.keys(items).join(', ')}`); amount(text, items[id]); }
  return stock;
};
const past = () => { if (date > now) fail('That date has not come yet.'); };
const slotFrom = (s) => SLOTS.find((x) => x.toLowerCase() === String(s).toLowerCase()) ?? fail(`"${s}" is not a meal. Use ${SLOTS.join(', ')}.`);

// Something that arrived on a day it was also counted: was it in the count?
function place(event, ids) {
  const at = ledger.events.findLastIndex((e) => e.type === 'count' && e.date === event.date && ids.some((id) => id in e.stock));
  if (at < 0 || opt.counted === 'no') return ledger.events.push(event);
  if (opt.counted !== 'yes') fail(`Some of this was counted on ${event.date}. Say --counted yes if the count already included it, or --counted no.`);
  ledger.events.splice(ledger.events.findIndex((e) => e.type === 'count' && e.date === event.date && ids.some((id) => id in e.stock)), 0, event);
}

const week = planWeek(planItems);
// A changed meal plan counts from today on. Days already gone keep the old one.
if (JSON.stringify(ledger.plans.at(-1)?.week) !== JSON.stringify(week)) {
  const from = ledger.plans.length ? now : date < now ? date : now;
  ledger.plans = [...ledger.plans.filter((p) => p.from !== from), { from, week }];
}

const lockFile = resolve(root, 'public/pantry-key.json');
const commands = {
  count() {
    past();
    if (opt.eaten === undefined) fail('Add --eaten none, --eaten all, or the meals already eaten that day, so they are not taken off twice.');
    const eaten = opt.eaten === 'none' ? [] : opt.eaten === 'all' ? SLOTS : opt.eaten.split(',').map((s) => slotFrom(s.trim()));
    ledger.events.push({ date, type: 'count', stock: stockFrom(rest), eaten });
  },
  buy() {
    const p = JSON.parse(readFileSync(resolve(rest[0] ?? fail('Name the purchase file.')), 'utf8'));
    if (!p.store || !isDate(p.bought ?? '') || !Array.isArray(p.items)) fail('A purchase needs store, bought (a date) and items.');
    if (p.arrived && (!isDate(p.arrived) || p.arrived > now)) fail('"arrived" has to be a date up to today, or null while it is on its way.');
    const stock = {};
    for (const { item, amount: text } of p.items) {
      if (stock[item]) fail(`${item} is listed twice. Put it on one line, like 3*14oz or 14oz+12oz.`);
      const twin = !opt.again && alreadyBought(ledger, { ...p, id: item });
      if (twin && !twin.date && p.arrived) { // it was on its way, and now it is here
        stock[item] = twin.stock[item];
        delete twin.stock[item];
        if (!Object.keys(twin.stock).length) ledger.events.splice(ledger.events.indexOf(twin), 1);
      } else if (twin) console.log(`Left out ${item}: already in the ${twin.store} purchase of ${twin.bought}.`);
      else Object.assign(stock, stockFrom([`${item}=${text}`]));
    }
    const ids = Object.keys(stock);
    if (!ids.length) { console.log('Nothing new in this purchase.'); return; }
    const event = { type: 'buy', store: p.store, bought: p.bought, stock, ...(p.order && { order: String(p.order) }), ...(p.arrived && { date: p.arrived }) };
    if (p.arrived) place(event, ids); else ledger.events.push(event);
  },
  arrived() {
    past();
    const found = ledger.events.filter((e) => e.type === 'buy' && !e.date && e.store.toLowerCase() === rest[0]?.toLowerCase() && (e.order === rest[1] || (!e.order && e.bought === rest[1])));
    if (!found.length) fail('No purchase on its way matches that store and order.');
    for (const e of found) { ledger.events.splice(ledger.events.indexOf(e), 1); place({ ...e, date }, Object.keys(e.stock)); }
  },
  add() { past(); const stock = stockFrom(rest); place({ date, type: 'add', stock, ...(opt.note && { note: opt.note }) }, Object.keys(stock)); },
  use() { past(); const stock = stockFrom(rest); place({ date, type: 'use', stock, ...(opt.note && { note: opt.note }) }, Object.keys(stock)); },
  made() {
    past();
    const batch = rest[0];
    if (!BATCHES[batch]) fail(`A batch is one of ${Object.keys(BATCHES).join(', ')}.`);
    if (opt.gives) amount(opt.gives, itemsOf(ledger)[batch]);
    place({ date, type: 'made', batch, ...(opt.gives && { gives: opt.gives }) }, [batch, ...Object.keys(BATCHES[batch].uses)]);
  },
  skip() { ledger.events.push({ date, type: 'skip', slot: rest[0] === 'all' ? 'all' : slotFrom(rest[0]) }); },
  swap() {
    const slot = slotFrom(rest[0]);
    let to;
    if (opt.foods) to = { name: opt.name ?? fail('Give the meal a --name.'), uses: usesOf(Object.entries(pairs(opt.foods.split(','))).map(([k, q]) => [k, Number(q) || fail(`"${q}" is not a quantity.`)])) };
    else {
      const alt = planItems.find((d) => d.name === weekday(date)).alternates.find((a) => a.slot === slot) ?? fail(`${weekday(date)} has no alternate ${slot}. Use --name and --foods.`);
      to = { name: alt.name, uses: usesOf(alt.items) };
    }
    ledger.events.push({ date, type: 'swap', slot, ...to });
  },
  size() {
    const [id, ...sizes] = rest;
    if (!itemsOf(ledger)[id]) fail(`No item is called "${id}".`);
    for (const [k, v] of Object.entries(pairs(sizes))) {
      if (!['g', 'pack'].includes(k) || !(Number(v) > 0)) fail('Write a size as g=31 or pack=12.');
      ledger.items[id] = { ...ledger.items[id], [k]: Number(v), ...(k === 'g' && { guess: false }) };
    }
  },
  stores() {
    const s = JSON.parse(readFileSync(resolve(rest[0] ?? fail('Name the stores file.')), 'utf8'));
    if (!s.labels || !Object.keys(s.labels).length) fail('The stores file needs labels, like { "corner": "Corner shop" }.');
    const known = itemsOf(ledger), of = {};
    const check = (id) => (known[id] ? id : fail(`No item is called "${id}".`));
    for (const [key, name] of Object.entries(s.labels)) for (const id of Array.isArray(s[key]) ? s[key] : Object.keys(s[key] ?? {})) {
      if (of[check(id)]) fail(`${id} is under both ${of[id]} and ${name}.`);
      of[id] = name;
    }
    ledger.shops = { names: Object.values(s.labels), of, optional: Object.fromEntries(Object.entries(s.optional ?? {}).map(([id, why]) => [check(id), why])) };
    console.log(`${Object.keys(of).length} items have a shop.`);
  },
  shop() {
    for (const { name, rows } of pantryOn(ledger, date).shopping) {
      console.log(`${name ?? 'No shop set'}:`);
      for (const b of rows) console.log(`  ${b.item.name} (${b.id}): ${toBuy(b.need, b.item)}, short on ${shortDay(b.short)}${b.counted ? '' : ', not counted'}${b.optional ? ', optional' : ''}`);
    }
  },
  undo() {
    const newest = ledger.events.reduce((a, e) => (!a || e.id > a.id ? e : a), null) ?? fail('The ledger is empty.');
    ledger.events.splice(ledger.events.indexOf(newest), 1);
    console.log('Dropped', JSON.stringify(newest));
  },
  show() {
    const view = pantryOn(ledger, date);
    for (const r of view.rows) console.log(`${r.item.name}: ${left(r)}, ${lasts(r)}`);
    if (view.coming.length) console.log('On the way:', view.coming.map((e) => `${e.store} ${e.bought}`).join('; '));
    if (view.uncounted.length) console.log('Not counted yet:', view.uncounted.join(', '));
  },
  lock() {
    writeFileSync(lockFile, JSON.stringify(codeToLock(rest.join(''))));
    console.log('Saved public/pantry-key.json. Now seal.');
  },
  async seal() {
    if (!existsSync(lockFile)) fail('public/pantry-key.json is missing. Make it on the login page (Pantry, Make the code) and save it with the lock command.');
    writeFileSync(resolve(root, 'public/pantry.json'), JSON.stringify(await seal(JSON.parse(readFileSync(lockFile, 'utf8')).pub, ledger)));
    console.log('Sealed into public/pantry.json. It goes live with the next publish.');
  },
};
if (!Object.hasOwn(commands, command)) fail(`"${command}" is not a command.`);
const nextId = Math.max(0, ...ledger.events.map((e) => e.id ?? 0)) + 1;
await commands[command]();
ledger.events.filter((e) => !e.id).forEach((e, i) => { e.id = nextId + i; });
pantryOn(ledger, addDays(now, 1)); // a ledger that can't be replayed is never saved
if (!['show', 'shop'].includes(command)) { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, JSON.stringify(ledger, null, 1)); }
