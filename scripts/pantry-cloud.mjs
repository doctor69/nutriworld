// Moves the pantry between its private database on Cloudflare (D1, nutriworld-pantry)
// and a folder outside this repo, for a session that reaches Cloudflare only through
// its connector. pull and push print JavaScript to run with the connector's execute
// tool. Copies made by hand can slip, so every step checks a hash.
//
//   node scripts/pantry-cloud.mjs pull [stores] [cart]   prints code that reads the stock.
//                                  Save its answer, as it is, as <folder>/pulled.txt
//   node scripts/pantry-cloud.mjs open <folder>     checks it and writes ledger.json,
//                                  and stores.json and cart-log.json when they were asked for
//   node scripts/pantry.mjs <folder>/ledger.json ...     change it. No seal needed.
//   node scripts/pantry-cloud.mjs push <folder>     prints code that writes back only what
//                                  changed, sealed. It refuses when someone saved in between.
//   node scripts/pantry-cloud.mjs pushed <folder> <version>   after it said "Saved as version N":
//                                  the folder can then be changed and pushed again
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planItems } from '../src/data/mealPlan.js';
import { planWeek } from '../src/scripts/pantry/ledger.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const FILES = { ledger: 'ledger.json', stores: 'stores.json', cart: 'cart-log.json' };
const fail = (text) => { console.error(text); process.exit(1); };
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');
const [command, ...args] = process.argv.slice(2);
const folder = () => {
  const dir = resolve(args[0] ?? fail('Name the folder.'));
  if (!relative(root, dir).startsWith('..')) fail('That folder is inside the public repo. Keep the stock outside it.');
  return dir;
};
const baseFile = (dir) => join(dir, '.base.json'); // the stock as the database last had it
const week = JSON.stringify(planWeek(planItems));

// The ledger in pieces, so that a new entry doesn't send the rest again.
const pieces = (part, text) => (!text ? {} : part === 'ledger' ? Object.fromEntries(Object.entries(JSON.parse(text)).map(([k, v]) => [k, JSON.stringify(v)])) : { all: text });
// [where, how many characters go, what comes in their place]
function edit(a = '', b) {
  let start = 0, end = 0;
  while (start < Math.min(a.length, b.length) && a[start] === b[start]) start++;
  while (end < Math.min(a.length, b.length) - start && a.at(-1 - end) === b.at(-1 - end)) end++;
  return [start, a.length - start - end, b.slice(start, b.length - end)];
}

const CONNECT = `const NAME = 'nutriworld-pantry';
  const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
  const d1 = async (method, path, rest) => (await cloudflare.request({ method, path: '/accounts/' + accountId + '/d1/database' + path, ...rest })).result;
  const { uuid } = (await d1('GET', '', { query: { name: NAME } })).find((d) => d.name === NAME);
  const sql = async (sql, params) => (await d1('POST', '/' + uuid + '/query', { body: { sql, params } }))[0].results[0];`;

const pullCode = (parts) => `async () => {
  ${CONNECT}
  const row = await sql('SELECT version, ${parts.join(', ')} FROM stock WHERE id = 1');
  const texts = ${JSON.stringify(parts)}.map((p) => row[p]);
  const sums = await Promise.all(texts.map(sha));
  if (texts[0]) { const l = JSON.parse(texts[0]); for (const p of l.plans) if (await sha(JSON.stringify(p.week)) === '${hash(week)}') p.week = 0; texts[0] = JSON.stringify(l); }
  return [row.version, '${parts.join(' ')}', sums.join(' '), ...texts].join('\\n');
}`;

// Only what sealing needs from box.js, so there is one copy of that code.
const sealCode = () => readFileSync(join(root, 'src/scripts/pantry/box.js'), 'utf8').split('\n\n')
  .filter((block) => /^(\/\/ Seals|export const toB64|async function boxKey|export async function seal)/.test(block)).join('\n')
  .split('\n').filter((l) => !l.startsWith('//')).map((l) => l.replace(/^export /, '').replace(/; \/\/ .*$/, ';').trim()).join('\n');

const pushCode = (base, edits, want) => {
  const work = `async function work() {
  ${CONNECT}
  ${sealCode()}
  const row = await sql('SELECT version, ledger, stores, cart FROM stock WHERE id = 1');
  if (row.version !== base) return 'Refused: the stock is now version ' + row.version + ', not ' + base + '. Pull it again. Nothing was saved.';
  for (const [part, changes] of Object.entries(edits)) {
    const got = part !== 'ledger' ? { all: row[part] } : row.ledger ? Object.fromEntries(Object.entries(JSON.parse(row.ledger)).map(([k, v]) => [k, JSON.stringify(v)])) : {};
    for (const [key, change] of Object.entries(changes)) {
      if (!change) { delete got[key]; continue; }
      const old = got[key] || '';
      got[key] = old.slice(0, change[0]) + change[2] + old.slice(change[0] + change[1]);
    }
    row[part] = part !== 'ledger' ? got.all : '{' + Object.keys(got).sort().map((k) => JSON.stringify(k) + ':' + got[k]).join(',') + '}';
    if (await sha(row[part]) !== want[part]) return 'Refused: the change to ' + part + ' was not copied exactly. Nothing was saved.';
  }
  const box = JSON.stringify(await seal(${JSON.stringify(JSON.parse(readFileSync(join(root, 'public/pantry-key.json'), 'utf8')).pub)}, JSON.parse(row.ledger)));
  const saved = await sql("UPDATE stock SET version = version + 1, ledger = ?, stores = ?, cart = ?, sealed = ?, updated = datetime('now') WHERE id = 1 AND version = CAST(? AS INTEGER) RETURNING version", [row.ledger, row.stores, row.cart, box, String(base)]);
  return saved ? 'Saved as version ' + saved.version : 'Refused: someone else saved first. Pull it again. Nothing was saved.';
}`;
  return `async () => {
const base = ${base}, want = ${JSON.stringify(want)};
const edits = ${JSON.stringify(edits)};
${work}
const sum = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(work.toString())))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
return sum === '${hash(work)}' ? work() : 'Refused: this code was not copied exactly. Nothing was saved.';
}`;
};

// One way to write the stock down, so that a hash means the same on both sides.
const plain = (part, text) => {
  const value = JSON.parse(text);
  return JSON.stringify(part === 'ledger' ? Object.fromEntries(Object.keys(value).sort().map((k) => [k, value[k]])) : value);
};
const now = (dir, base) => Object.fromEntries(Object.keys(base.parts).filter((p) => existsSync(join(dir, FILES[p]))).map((p) => [p, plain(p, read(join(dir, FILES[p])))]));

const commands = {
  pull() {
    for (const p of args) if (!['stores', 'cart'].includes(p)) fail('pull takes only stores and cart.');
    console.log(pullCode(['ledger', ...args]));
  },
  open() {
    const dir = folder();
    const [version, names, sums, ...texts] = read(join(dir, 'pulled.txt')).replace(/\r/g, '').split('\n');
    const parts = (names ?? '').split(' ');
    if (!/^\d+$/.test(version) || parts[0] !== 'ledger') fail('pulled.txt has to hold the whole answer, from the version number on.');
    const base = { version: Number(version), parts: {} };
    parts.forEach((p, i) => {
      let text = texts[i] ?? '';
      if (p === 'ledger' && text) { const l = JSON.parse(text); for (const x of l.plans) if (x.week === 0) x.week = JSON.parse(week); text = JSON.stringify(l); }
      if (hash(text) !== sums.split(' ')[i]) fail(`${p} was not copied exactly. Save the answer again. Nothing was written.`);
      base.parts[p] = text;
    });
    mkdirSync(dir, { recursive: true });
    for (const [p, text] of Object.entries(base.parts)) if (text) writeFileSync(join(dir, FILES[p]), JSON.stringify(JSON.parse(text), null, 1));
    writeFileSync(baseFile(dir), JSON.stringify(base));
    console.log(`Version ${version} is in ${dir}.`);
  },
  push() {
    const dir = folder(), base = JSON.parse(read(baseFile(dir)) || fail('Run open first.'));
    const edits = {}, want = {};
    for (const [p, text] of Object.entries(now(dir, base))) {
      if (text === base.parts[p]) continue;
      const a = pieces(p, base.parts[p]), b = pieces(p, text);
      edits[p] = Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]).map((k) => [k, k in b ? edit(a[k], b[k]) : null]));
      want[p] = hash(text);
    }
    if (!Object.keys(edits).length) fail('Nothing changed since the last pull.');
    console.log(pushCode(base.version, edits, want));
  },
  pushed() {
    const dir = folder(), base = JSON.parse(read(baseFile(dir)) || fail('Run open first.'));
    if (Number(args[1]) !== base.version + 1) fail(`The next version is ${base.version + 1}. If the answer named another, pull again.`);
    writeFileSync(baseFile(dir), JSON.stringify({ version: base.version + 1, parts: { ...base.parts, ...now(dir, base) } }));
    console.log(`The folder holds version ${args[1]}.`);
  },
};
if (!Object.hasOwn(commands, command ?? '')) fail('The commands are listed at the top of the script.');
commands[command]();
