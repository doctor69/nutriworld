// Encrypts one HTML file for the /lantern page. This repo is public, so only the
// encrypted result (public/lantern.json) belongs in it: keep the HTML file, the
// key file and the passcode outside the repo.
//
//   Set or change the passcode:  LANTERN_PASSCODE='...' node scripts/lock.mjs passcode <key file>
//   Encrypt a new page version:  node scripts/lock.mjs page <html file> <key file>
//   Make the pantry's lock once: node scripts/lock.mjs pantry <key file>
//
// The page is encrypted with a random key. The passcode only unlocks that key, so
// new page versions do not need the passcode. "passcode" also makes a new random
// key, so run "page" right after it. Old versions stay readable in git history to
// anyone who has the old passcode.
//
// The pantry lock (public/pantry-key.json) is a public key, which lets
// scripts/pantry.mjs seal the stock without this key file, and its private half,
// locked with the page's key. After a passcode change, make it again and then
// seal the pantry again.
import { webcrypto as wc, randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { cleanPasscode } from '../src/scripts/passcode.js';
import { newLock, openLock } from '../src/scripts/pantry/box.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = resolve(root, 'public/lantern.json');
const b64 = (b) => Buffer.from(b).toString('base64');
const outside = (p) => {
  const full = resolve(p);
  if (!relative(root, full).startsWith('..')) throw new Error(`${p} is inside the public repo. Move it out first.`);
  return full;
};
const seal = async (key, data) => {
  const iv = randomBytes(12);
  return { iv: b64(iv), data: b64(await wc.subtle.encrypt({ name: 'AES-GCM', iv }, key, data)) };
};

const [mode, a, b] = process.argv.slice(2);

if (mode === 'passcode' && a) {
  const keyFile = outside(a);
  const pass = cleanPasscode(process.env.LANTERN_PASSCODE || '');
  if (pass.length < 16) throw new Error('Set LANTERN_PASSCODE to at least 16 characters. Short ones can be guessed offline.');
  const salt = randomBytes(16);
  const rounds = 600000;
  const base = await wc.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  const wrap = await wc.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const raw = randomBytes(32);
  const key = { salt: b64(salt), rounds, ...(await seal(wrap, raw)) };
  writeFileSync(keyFile, JSON.stringify({ raw: b64(raw), key }, null, 2), { mode: 0o600 });
  console.log('New key saved. Now encrypt the page again with it.');
} else if (mode === 'page' && a && b) {
  const html = readFileSync(outside(a));
  const { raw, key } = JSON.parse(readFileSync(outside(b), 'utf8'));
  const pageKey = await wc.subtle.importKey('raw', Buffer.from(raw, 'base64'), 'AES-GCM', false, ['encrypt']);
  writeFileSync(out, JSON.stringify({ key, page: await seal(pageKey, gzipSync(html)) }));
  console.log(`Encrypted ${html.length} bytes into public/lantern.json`);
} else if (mode === 'pantry' && a) {
  const { raw } = JSON.parse(readFileSync(outside(a), 'utf8'));
  const pageKey = await wc.subtle.importKey('raw', Buffer.from(raw, 'base64'), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const lockFile = resolve(root, 'public/pantry-key.json');
  const works = existsSync(lockFile) && await openLock(JSON.parse(readFileSync(lockFile, 'utf8')), pageKey).then(() => true, () => false);
  if (works) console.log('public/pantry-key.json already works with this key. Nothing changed.');
  else {
    writeFileSync(lockFile, JSON.stringify(await newLock(pageKey)));
    console.log('New lock in public/pantry-key.json. Seal the pantry again with it.');
  }
} else {
  console.error('Usage: lock.mjs passcode <key file> | lock.mjs page <html file> <key file> | lock.mjs pantry <key file>');
  process.exit(1);
}
