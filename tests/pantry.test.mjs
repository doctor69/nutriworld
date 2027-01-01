// Run with: node --test "tests/*.test.mjs"
// Every amount here is invented.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { planItems } from '../src/data/mealPlan.js';
import { FOOD_USE, ITEMS, BATCHES } from '../src/data/pantryItems.js';
import { SLOTS, addDays, alreadyBought, amount, pantryOn, planWeek, today, usesOf, weekday } from '../src/scripts/pantry/ledger.js';
import { codeToLock, lockToCode, newLock, openLock, seal, unseal } from '../src/scripts/pantry/box.js';
import { pantryHtml } from '../src/scripts/pantry/view.js';
import { keepTicks } from '../src/scripts/pantry/ticks.js';

const week = planWeek(planItems);
const book = (...events) => ({ v: 1, plans: [{ from: '2027-01-01', week }], items: {}, events });
const left = (ledger, date, id) => pantryOn(ledger, date).rows.find((r) => r.id === id).n;
const MON = '2027-01-04'; // the plan's eggs: Tue 3, Wed 1, Thu 3, Sat 3, Sun 2

test('every food in the plan and its alternates is known, and every use is an item', () => {
  for (const d of planItems) for (const m of [...d.meals, ...d.alternates]) usesOf(m.items);
  for (const uses of [...Object.values(FOOD_USE).filter(Boolean), ...Object.values(BATCHES).map((b) => b.uses)]) for (const id of Object.keys(uses)) assert.ok(ITEMS[id], id);
  for (const d of planItems) for (const m of d.meals) assert.ok(SLOTS.includes(m.slot));
});

test('counts down day by day, and a week uses what the plan says', () => {
  const l = book({ date: MON, type: 'count', stock: { eggs: '14', powder: '10' }, eaten: [] });
  assert.equal(weekday(MON), 'Monday');
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map((n) => left(l, addDays(MON, n), 'eggs')), [14, 14, 11, 10, 7, 7, 4, 2]);
  assert.equal(left(l, addDays(MON, 7), 'powder'), 3);
});

test('a count after some of the day was eaten is not counted twice', () => {
  const tue = addDays(MON, 1);
  const before = book({ date: tue, type: 'count', stock: { eggs: '9', almondMilk: '4' }, eaten: [] });
  const after = book({ date: tue, type: 'count', stock: { eggs: '9', almondMilk: '4' }, eaten: ['First meal'] });
  assert.equal(left(before, addDays(tue, 1), 'eggs'), 6);
  assert.equal(left(after, addDays(tue, 1), 'eggs'), 9);
  assert.equal(left(after, addDays(tue, 1), 'almondMilk'), 3, 'the shake was still to come');
});

test('a recount on a day already counted down replaces the number', () => {
  const l = book({ date: MON, type: 'count', stock: { eggs: '14' }, eaten: [] }, { date: addDays(MON, 3), type: 'count', stock: { eggs: '5' }, eaten: [] });
  assert.equal(left(l, addDays(MON, 3), 'eggs'), 5);
  assert.equal(left(l, addDays(MON, 4), 'eggs'), 2);
});

test('a swap takes the other meal, and a skip takes nothing', () => {
  const count = { date: MON, type: 'count', stock: { eggs: '10', avocado: '4', powder: '10' }, eaten: [] };
  const tue = addDays(MON, 1), wed = addDays(MON, 2);
  const swap = { date: tue, type: 'swap', slot: 'Snack', name: 'Shake and 2 eggs', uses: usesOf([['shake', 1], ['egg', 2]]) };
  assert.equal(left(book(count, swap), wed, 'eggs'), 5);
  assert.equal(left(book(count, swap), wed, 'avocado'), 2.5);
  assert.equal(left(book(count, { date: tue, type: 'skip', slot: 'First meal' }), wed, 'eggs'), 10);
  const off = book(count, { date: tue, type: 'skip', slot: 'all' });
  assert.equal(left(off, wed, 'eggs'), 10);
  assert.equal(left(off, wed, 'powder'), 9);
  assert.equal(left(book(count, swap, { date: tue, type: 'skip', slot: 'Snack' }), wed, 'eggs'), 7, 'the last word wins');
});

test('reaches zero, stays there, and a restock starts from zero', () => {
  const l = book({ date: MON, type: 'count', stock: { eggs: '4' }, eaten: [] });
  const thu = addDays(MON, 3);
  assert.equal(left(l, thu, 'eggs'), 0);
  assert.equal(left(l, addDays(MON, 6), 'eggs'), 0);
  const row = pantryOn(l, thu).rows[0];
  assert.deepEqual([row.state, row.days], ['out', 0]);
  l.events.push({ date: addDays(MON, 4), type: 'buy', store: 'Shop', bought: thu, stock: { eggs: '1 pack' } });
  assert.equal(left(l, addDays(MON, 4), 'eggs'), 12);
  assert.equal(left(l, addDays(MON, 6), 'eggs'), 9);
});

test('a late restock with an earlier date falls into place', () => {
  const l = book({ date: MON, type: 'count', stock: { eggs: '4' }, eaten: [] }, { date: addDays(MON, 5), type: 'count', stock: { eggs: '8' }, eaten: [] },
    { date: addDays(MON, 2), type: 'add', stock: { eggs: '12' } });
  assert.equal(left(l, addDays(MON, 5), 'eggs'), 8, 'the later count already included them');
});

test('says when something runs short', () => {
  const r = pantryOn(book({ date: MON, type: 'count', stock: { eggs: '6' }, eaten: [] }), MON).rows[0];
  assert.deepEqual([r.short, r.days, r.state], [addDays(MON, 3), 3, 'soon']);
  assert.deepEqual(r.week.map((d) => d.ok), [true, true, true, false, true, false, false]);
});

test('a purchase on its way waits, and the same one never counts twice', () => {
  const buy = { type: 'buy', store: 'Walmart', order: '200-11', bought: MON, stock: { eggs: '12' } };
  const l = book({ date: MON, type: 'count', stock: { eggs: '5' }, eaten: [] }, buy);
  assert.equal(left(l, MON, 'eggs'), 5);
  assert.equal(pantryOn(l, MON).coming.length, 1);
  assert.ok(alreadyBought(l, { store: 'walmart', order: '20011', bought: MON, id: 'eggs' }));
  assert.ok(!alreadyBought(l, { store: 'Walmart', order: '200-12', bought: MON, id: 'eggs' }));
  assert.ok(alreadyBought(l, { store: 'Walmart', bought: MON, id: 'eggs' }), 'a slip with no number');
  assert.ok(!alreadyBought(l, { store: 'Walmart', bought: addDays(MON, 1), id: 'eggs' }));
});

test('a batch takes its ingredients and adds servings', () => {
  const l = book({ date: MON, type: 'count', stock: { milk: '8', yogurt: '0' }, eaten: [] }, { date: MON, type: 'made', batch: 'yogurt', gives: '740g' });
  assert.equal(left(l, MON, 'milk'), 0);
  assert.equal(left(l, MON, 'yogurt'), 4);
  assert.equal(left(l, addDays(MON, 1), 'yogurt'), 3);
});

test('a changed plan leaves past days alone', () => {
  const l = book({ date: MON, type: 'count', stock: { eggs: '14' }, eaten: [] });
  const bare = structuredClone(week);
  for (const d of Object.values(bare)) for (const m of d) m.uses = {};
  l.plans.push({ from: addDays(MON, 3), week: bare });
  assert.equal(left(l, addDays(MON, 7), 'eggs'), 10);
});

test('reads amounts', () => {
  const n = (text, id) => amount(text, ITEMS[id]);
  assert.deepEqual(n('430g-46g', 'peanutButter'), { n: 24, est: false });
  assert.equal(n('3*14oz', 'paneer').n, 1190.7);
  assert.equal(n('1 pack + 3', 'eggs').n, 15);
  assert.equal(n('350g', 'powder').est, true);
  assert.equal(n('9~', 'eggs').est, true);
  assert.equal(n('9', 'eggs').est, false);
  for (const bad of ['', 'some', '3 dozen', '100g-200g', '-3', '3--2']) assert.throws(() => n(bad, 'paneer'), undefined, bad);
  assert.throws(() => n('200g', 'eggs'));
});

test('the day turns at midnight in New York, clock changes included', () => {
  assert.equal(today(new Date('2027-01-05T04:59:00Z')), '2027-01-04');
  assert.equal(today(new Date('2027-01-05T05:00:00Z')), '2027-01-05');
  assert.equal(today(new Date('2027-07-05T04:00:00Z')), '2027-07-05');
  assert.equal(addDays('2027-03-13', 2), '2027-03-15');
  assert.equal(addDays('2027-11-06', 2), '2027-11-08');
});

test('only the page key opens the sealed stock, and the seal needs no secret', async () => {
  const make = () => crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const key = await make(), lock = await newLock(key);
  const box = await seal(lock.pub, { eggs: 'forty-one' });
  assert.deepEqual(await unseal(await openLock(lock, key), box), { eggs: 'forty-one' });
  await assert.rejects(openLock(lock, await make()));
  assert.ok(!Buffer.from(box.data, 'base64').includes('forty'));
  const code = lockToCode(lock);
  assert.deepEqual(codeToLock(` ${code.slice(0, 90)}\n${code.slice(90)} `), lock, 'survives being wrapped when pasted');
  assert.throws(() => codeToLock(code.slice(0, 120)));
  const big = await seal(lock.pub, { eggs: 'x'.repeat(900) });
  assert.equal(big.data.length, box.data.length, 'the size gives nothing away');
});

const shopList = (ledger, date) => Object.fromEntries(pantryOn(ledger, date).shopping.map((s) => [s.name, s.rows]));
const shops = { names: ['Corner', 'Market'], of: { eggs: 'Corner', tofu: 'Corner', milk: 'Corner', powder: 'Market' }, optional: { tofu: 'or not' } };

test('the shopping list: 7 days ahead, by shop, with the least that covers it', () => {
  const l = { ...book({ id: 1, date: MON, type: 'count', stock: { eggs: '6', powder: '2', tofu: '0', milk: '0', yogurt: '9', cheese: '40' }, eaten: [] }), shops };
  const list = shopList(l, MON);
  assert.deepEqual(list.Corner.map((r) => [r.id, r.need, r.short]), [['eggs', 6, addDays(MON, 3)], ['tofu', 150, addDays(MON, 6)]], 'optional comes last');
  assert.deepEqual(list.Market.map((r) => [r.id, r.need]), [['powder', 6]]);
  assert.ok(!Object.values(list).flat().some((r) => r.id === 'cheese' || r.id === 'milk'));
  assert.ok(list.null.some((r) => r.id === 'almondMilk' && !r.counted), 'never counted, and no shop set');
  assert.equal(shopList(l, addDays(MON, 1)).Corner[0].need, 9, 'it follows the days by itself');
  const html = pantryHtml(l, MON);
  assert.ok(html.indexOf('Corner list') < html.indexOf('>Market<') && html.includes('data-tick="eggs" data-entry="1"') && html.includes('Optional: or not'));
});

test('a dish running short asks for its ingredients, and what is on its way is not asked for', () => {
  const count = { id: 1, date: MON, type: 'count', stock: { yogurt: '2', milk: '3', powder: '0' }, eaten: [] };
  const l = { ...book(count, { id: 2, type: 'buy', store: 'Market', bought: MON, stock: { powder: '20' } }), shops };
  const list = shopList(l, MON);
  const milk = list.Corner.find((r) => r.id === 'milk');
  assert.deepEqual([milk.need, milk.dishes, milk.direct], [5, ['yogurt'], false]);
  assert.ok(!Object.values(list).flat().some((r) => r.id === 'yogurt' || r.id === 'powder'));
  count.stock.yogurt = '9';
  assert.ok(!shopList(l, MON).Corner.some((r) => r.id === 'milk'));
});

test('a tick goes once the item is restocked or recounted, or after a week', () => {
  const saved = { eggs: { entry: 4, on: MON }, milk: { entry: 2, on: MON } };
  assert.deepEqual(Object.keys(keepTicks(saved, [{ id: 'eggs', entry: 4 }, { id: 'milk', entry: 5 }, { id: 'oil', entry: 1 }], addDays(MON, 7))), ['eggs']);
  assert.deepEqual(keepTicks(saved, [{ id: 'eggs', entry: 4 }], addDays(MON, 8)), {});
  assert.deepEqual(keepTicks(null, [{ id: 'eggs', entry: 4 }], MON), {});
});

test('the page escapes what the ledger says', () => {
  const l = book({ date: MON, type: 'add', stock: { odd: '2' }, note: '<img src=x>' });
  l.items.odd = { name: '<b>Odd</b>', group: '<i>' };
  const html = pantryHtml(l, MON);
  assert.ok(!html.includes('<img') && !html.includes('<b>Odd') && html.includes('&#60;b&#62;Odd'));
});

test('the command tool: count, buy twice, arrive, undo', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pantry-')), file = join(dir, 'ledger.json'), slip = join(dir, 'slip.json');
  const run = (...args) => execFileSync('node', [new URL('../scripts/pantry.mjs', import.meta.url).pathname, file, ...args], { encoding: 'utf8', stdio: 'pipe' });
  const events = () => JSON.parse(readFileSync(file, 'utf8')).events;
  const day = addDays(today(), -2);
  assert.throws(() => run('count', 'eggs=9'), /eaten/);
  run('count', 'eggs=9', '--eaten', 'all', '--date', day);
  const order = { store: 'Shop', order: 'A-1', bought: day, arrived: null, items: [{ item: 'eggs', amount: '12' }] };
  writeFileSync(slip, JSON.stringify(order)); run('buy', slip);
  assert.match(run('buy', slip), /Left out eggs/);
  assert.equal(events().length, 2);
  writeFileSync(slip, JSON.stringify({ ...order, arrived: day }));
  assert.throws(() => run('buy', slip), /counted/);
  run('buy', slip, '--counted', 'no');
  assert.match(run('buy', slip), /Nothing new/);
  assert.equal(events().length, 2);
  assert.match(run('show', '--date', day), /Eggs: 21 eggs/);
  run('undo');
  assert.equal(events().length, 1);
  const shopsFile = join(dir, 'shops.json');
  writeFileSync(shopsFile, JSON.stringify({ labels: { a: 'Corner', b: 'Market' }, a: ['eggs'], b: { powder: { id: '1' } }, optional: { eggs: 'why' } }));
  run('stores', shopsFile);
  assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')).shops, { names: ['Corner', 'Market'], of: { eggs: 'Corner', powder: 'Market' }, optional: { eggs: 'why' } });
  assert.match(run('shop', '--date', day), /Corner:\n {2}Eggs/);
  writeFileSync(shopsFile, JSON.stringify({ labels: { a: 'Corner', b: 'Market' }, a: ['eggs'], b: ['eggs'] }));
  assert.throws(() => run('stores', shopsFile), /under both/);
});
