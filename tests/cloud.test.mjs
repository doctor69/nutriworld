// The pantry's server, its database and the page's backup copy. All amounts are invented.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { planItems } from '../src/data/mealPlan.js';
import { planWeek } from '../src/scripts/pantry/ledger.js';
import worker from '../worker/pantry.js';
import { newLock, openLock, seal, unseal } from '../src/scripts/pantry/box.js';
import { SERVER, readStock } from '../src/scripts/pantry/live.js';
import { pantryHtml } from '../src/scripts/pantry/view.js';

const path = (p) => new URL(`../${p}`, import.meta.url).pathname;
const schema = readFileSync(path('worker/pantry.js'), 'utf8').match(/CREATE TABLE stock[\s\S]*?datetime\('now'\)\);/)[0].replace(/^\/\/ */gm, '');
function database() {
  const db = new DatabaseSync(':memory:');
  db.exec(schema);
  return db;
}
// The connector's execute tool, with this database behind it.
const execute = (db, code) => new Function('cloudflare', 'accountId', `return (${code})()`)({
  async request({ method, path: p, body }) {
    if (method === 'GET') return { result: [{ name: 'other', uuid: 'x' }, { name: 'nutriworld-pantry', uuid: 'u1' }] };
    assert.equal(p, '/accounts/acc/d1/database/u1/query');
    return { result: [{ results: db.prepare(body.sql).all(...(body.params ?? [])) }] };
  },
}, 'acc');

test('a change goes to the database and back, and an old copy is refused', async () => {
  const db = database(), root = mkdtempSync(join(tmpdir(), 'cloud-'));
  const cloud = (...args) => execFileSync('node', [path('scripts/pantry-cloud.mjs'), ...args], { encoding: 'utf8', stdio: 'pipe' });
  const pantry = (dir, ...args) => execFileSync('node', [path('scripts/pantry.mjs'), join(dir, 'ledger.json'), ...args], { encoding: 'utf8', stdio: 'pipe' });
  const pull = async (name) => {
    const dir = join(root, name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'pulled.txt'), await execute(db, cloud('pull', 'stores', 'cart')));
    cloud('open', dir);
    return dir;
  };
  const a = await pull('a');
  pantry(a, 'count', 'eggs=9', '--eaten', 'none');
  writeFileSync(join(a, 'stores.json'), '{ "note": "é ✓" }');
  writeFileSync(join(a, 'cart-log.json'), '[]');
  assert.equal(await execute(db, cloud('push', a)), 'Saved as version 1');
  cloud('pushed', a, '1');

  const b = await pull('b');
  assert.ok(!readFileSync(join(b, 'pulled.txt'), 'utf8').includes('"week":{'), 'the plan is not sent when this repo has it');
  const same = (f) => assert.deepEqual(JSON.parse(readFileSync(join(a, f), 'utf8')), JSON.parse(readFileSync(join(b, f), 'utf8')), f);
  ['ledger.json', 'stores.json', 'cart-log.json'].forEach(same);

  pantry(b, 'use', 'eggs=2', '--counted', 'no');
  const code = cloud('push', b);
  assert.ok(code.length < 4500 && !code.includes('eggs=9') && !code.includes('"9"'), 'only the change is sent');
  assert.match(await execute(db, code.replace('"stock', '"stocks').replace('\\"2\\"', '\\"3\\"')), /^Refused: the change to ledger/);
  assert.match(await execute(db, code.replace('pantry v1', 'pantry v2')), /^Refused: this code/);
  assert.equal(await execute(db, code), 'Saved as version 2');
  assert.match(await execute(db, code), /^Refused: the stock is now version 2/);
  pantry(a, 'use', 'eggs=1', '--counted', 'no');
  assert.match(await execute(db, cloud('push', a)), /^Refused: the stock is now version 2/);
  assert.equal(JSON.parse(db.prepare('SELECT ledger FROM stock').get().ledger).events.length, 2);
  const box = JSON.parse(db.prepare('SELECT sealed FROM stock').get().sealed);
  assert.deepEqual(Object.keys(box), ['v', 'epk', 'iv', 'data']);

  cloud('pushed', b, '2');
  pantry(b, 'undo');
  assert.equal(await execute(db, cloud('push', b)), 'Saved as version 3');
  const damaged = join(root, 'b', 'pulled.txt');
  writeFileSync(damaged, readFileSync(damaged, 'utf8').replace('"9"', '"8"'));
  assert.throws(() => cloud('open', b), /not copied exactly/);
  assert.throws(() => cloud('open', path('public')), /inside the public repo/);
});

test('the server gives out the sealed copy and nothing else', async () => {
  const db = database();
  db.prepare("UPDATE stock SET version = 7, ledger = 'PLAIN', stores = 'PLAIN', cart = 'PLAIN', sealed = '{\"v\":1}'").run();
  const asked = [];
  const env = { DB: { prepare: (sql) => ({ first: async () => { asked.push(sql); return db.prepare(sql).get(); } }) } };
  const ask = (p, init) => worker.fetch(new Request(`https://x.example${p}`, init), env);
  const good = await ask('/pantry.json?x=ledger');
  assert.equal(await good.text(), '{"v":1}');
  assert.equal(good.headers.get('Access-Control-Allow-Origin'), 'https://doctor69.github.io');
  const again = await ask('/pantry.json', { headers: { 'If-None-Match': 'W/"7"' } });
  assert.deepEqual([again.status, await again.text()], [304, '']);
  for (const p of ['/', '/ledger', '/pantry.json/', '/stock', '/pantry.json%00', '/.env']) { const r = await ask(p); assert.deepEqual([r.status, await r.text()], [404, ''], p); }
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']) { const r = await ask('/pantry.json', { method }); assert.deepEqual([r.status, await r.text()], [405, ''], method); }
  const broken = await worker.fetch(new Request('https://x.example/pantry.json'), { DB: { prepare() { throw new Error('PLAIN'); } } });
  assert.deepEqual([broken.status, await broken.text()], [503, '']);
  assert.ok(asked.length && asked.every((sql) => !/ledger|stores|cart|\*/.test(sql)), 'the plain stock is never selected');
});

test('the page takes the server\'s copy, and the published one when that fails', async () => {
  const pageKey = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const lock = await newLock(pageKey), other = await newLock(pageKey), mine = await openLock(lock, pageKey);
  const [fresh, old, foreign] = await Promise.all([seal(lock.pub, 'fresh'), seal(lock.pub, 'old'), seal(other.pub, 'foreign')]);
  const read = (server, file) => readStock((box) => unseal(mine, box), 'file', async (url) => {
    const got = url === `${SERVER}/pantry.json` ? server : url === 'file' ? file : assert.fail(url);
    if (got instanceof Error) throw got;
    return got;
  });
  const down = new Error('down');
  assert.deepEqual(await read(fresh, down), { ledger: 'fresh', seal: fresh.iv, live: true });
  for (const server of [down, null, foreign, {}]) assert.deepEqual(await read(server, old), { ledger: 'old', seal: old.iv, live: false });
  assert.equal(await read(down, null), null);
  await assert.rejects(read(down, down), { cause: 'load' });
  await assert.rejects(read(down, foreign), { cause: 'open' });
  const empty = { v: 1, plans: [{ from: '2027-01-01', week: planWeek(planItems) }], items: {}, events: [] };
  assert.ok(!pantryHtml(empty, '2027-01-04').includes('older copy') && pantryHtml(empty, '2027-01-04', { old: true }).includes('older copy'));
});
