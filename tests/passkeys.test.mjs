// Passkeys on the login page, with an invented phone and the real server code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/pantry.js';
import { newLock, openSigner } from '../src/scripts/pantry/box.js';
import { SERVER } from '../src/scripts/pantry/live.js';
import { ask, create, deviceName, loadKeys, lockCopy, readInfo, saveKeys, unlockWith } from '../src/scripts/passkeys.js';
import { keysHtml } from '../src/scripts/passkeys-view.js';

const schema = readFileSync(new URL('../worker/pantry.js', import.meta.url), 'utf8').match(/CREATE TABLE passkeys[\s\S]*?'\[\]'\);/)[0].replace(/^\/\/ */gm, '');
const url = `${SERVER}/passkeys.json`;
const aes = (raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

// The page's key, its pantry lock, and a server that knows the lock's public half.
async function setUp() {
  const raw = crypto.getRandomValues(new Uint8Array(32)), key = await aes(raw), lock = await newLock(key);
  const db = new DatabaseSync(':memory:');
  db.exec(schema);
  const env = { PUB: lock.pub, DB: { prepare: (sql) => { const q = (...a) => ({ bind: (...b) => q(...b), first: async () => { assert.ok(!/stock/.test(sql)); return db.prepare(sql).get(...a) ?? null; } }); return q(); } } };
  const call = (init) => worker.fetch(new Request(url, init), env);
  globalThis.fetch = (u, init = {}) => { assert.equal(String(u), url); return call({ method: init.method, headers: init.headers, body: init.body }); };
  return { raw, key, sign: await openSigner(lock, key), call, row: () => db.prepare('SELECT * FROM passkeys').get() };
}
// A phone: each passkey has its own secret, and gives it only for that site.
function phone({ atOnce = true, prf = true } = {}) {
  const held = new Map(), b = (x) => Buffer.from(x).toString('base64');
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { credentials: {
    async create({ publicKey: p }) {
      assert.equal(p.rp.id, 'doctor69.github.io');
      if (p.excludeCredentials.some((c) => held.has(b(c.id)))) throw Object.assign(new Error(), { name: 'InvalidStateError' });
      const rawId = crypto.getRandomValues(new Uint8Array(20)), first = crypto.getRandomValues(new Uint8Array(32)).buffer;
      held.set(b(rawId), first);
      return { rawId: rawId.buffer, getClientExtensionResults: () => (prf ? { prf: { enabled: true, ...(atOnce && { results: { first } }) } } : {}) };
    },
    async get({ publicKey: p }) {
      assert.equal(p.userVerification, 'required');
      const hit = p.allowCredentials.find((c) => held.has(b(c.id)));
      if (!hit) throw Object.assign(new Error(), { name: 'NotAllowedError' });
      return { rawId: hit.id.buffer, getClientExtensionResults: () => ({ prf: { results: { first: held.get(b(hit.id)) } } }) };
    },
  } } });
}
globalThis.location = { hostname: 'doctor69.github.io' };

test('a passkey opens the page key, on two phones, until it is removed', async () => {
  const page = await setUp();
  const add = async (made, name) => saveKeys(page.sign, ((copy) => (keys) => [...keys, copy])(await lockCopy(made, page.raw, page.key, { name, added: 'Jan 1' })));
  phone();
  const first = await create([]);
  await add(first, 'iPhone');
  assert.deepEqual(await unlockWith((await loadKeys()).keys, await ask([first.id])), page.raw);
  await assert.rejects(create([first.id]), { name: 'InvalidStateError' });
  phone({ atOnce: false });
  const second = await create([first.id]);
  assert.deepEqual([second.secret, second.able], [undefined, true], 'this phone gives its secret on the next use');
  second.secret = (await ask([second.id])).secret;
  await add(second, 'Android phone');
  const { v, keys } = await loadKeys();
  assert.deepEqual([v, keys.length], [2, 2]);
  assert.deepEqual(await unlockWith(keys, await ask(keys.map((k) => k.id))), page.raw);
  assert.deepEqual((await Promise.all(keys.map((k) => readInfo(page.key, k)))).map((i) => i.name), ['iPhone', 'Android phone']);
  assert.equal(await unlockWith(keys, { id: first.id, secret: second.secret }), null, 'another secret opens nothing');
  const stored = page.row().keys;
  assert.ok(!stored.includes('iPhone') && !stored.includes(Buffer.from(page.raw).toString('base64')) && !stored.includes(Buffer.from(second.secret).toString('base64')));
  await saveKeys(page.sign, (list) => list.filter((k) => k.id !== second.id));
  assert.equal(await unlockWith((await loadKeys()).keys, await ask([second.id])), null);
  phone({ prf: false });
  assert.equal((await create([])).able, false);
});

test('only the unlocked page can change the list, and a save can\'t be sent twice', async () => {
  const page = await setUp(), stranger = await setUp();
  const good = { id: 'AAAA', key: { iv: 'AAAA', data: 'AAAA' }, info: { iv: 'AAAA', data: 'AAAA' } };
  const put = async (who, body, edit = (x) => x) => (await page.call({ method: 'PUT', body: edit(JSON.stringify({ body, signed: await who.sign(`nutriworld passkeys\n${body}`) })) })).status;
  const body = (keys, v = 0) => JSON.stringify({ v, keys });
  assert.equal(await put(stranger, body([good])), 403);
  assert.equal(await put(page, body([good]), (t) => t.replace('AAAA', 'BBBB')), 403);
  for (const junk of ['', '{}', 'null', '{"body":1}', '{"body":"{}","signed":"AAAA"}']) assert.ok([400, 403].includes((await page.call({ method: 'PUT', body: junk })).status), junk);
  assert.equal((await page.call({ method: 'PUT', body: 'x'.repeat(20001) })).status, 413);
  for (const keys of [null, [{}], [{ ...good, id: '<b>' }], Array(11).fill(good)]) assert.equal(await put(page, body(keys)), 400);
  assert.deepEqual([page.row().version, page.row().keys], [0, '[]'], 'nothing was written so far');
  assert.equal(await put(page, body([{ ...good, extra: 'x' }])), 204);
  assert.equal(await put(page, body([{ ...good, extra: 'x' }])), 409);
  assert.deepEqual(JSON.parse(page.row().keys), [good]);
  const pre = await page.call({ method: 'OPTIONS' });
  assert.deepEqual([pre.status, pre.headers.get('Access-Control-Allow-Origin')], [204, 'https://doctor69.github.io']);
  for (const method of ['POST', 'PATCH', 'DELETE']) assert.equal((await page.call({ method })).status, 405);
});

test('two devices saving at once both keep their passkey', async () => {
  const page = await setUp();
  const one = (id) => ({ id, key: { iv: 'AAAA', data: 'AAAA' }, info: { iv: 'AAAA', data: 'AAAA' } });
  await Promise.all(['AAAA', 'BBBB'].map((id) => saveKeys(page.sign, (keys) => [...keys, one(id)])));
  assert.deepEqual((await loadKeys()).keys.map((k) => k.id).sort(), ['AAAA', 'BBBB']);
});

test('the tab escapes names and guesses the device', () => {
  const html = keysHtml([{ id: 'AAAA', name: '<img>', added: '<b>' }], { name: '"x', half: null, able: true });
  assert.ok(!html.includes('<img>') && !html.includes('Added <b>') && !html.includes('value=""x'));
  assert.ok(!keysHtml([], { name: '', able: false }).includes('<form'));
  assert.equal(deviceName('Mozilla/5.0 (Linux; Android 15; TCL)'), 'Android phone');
  assert.equal(deviceName('Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X)'), 'iPhone');
});
