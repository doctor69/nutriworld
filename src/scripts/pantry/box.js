// Seals the pantry ledger. Anyone can seal with the public key; only the private
// key, which is itself locked inside the login page's key, can open it.
// Runs the same in the browser and in Node.
const subtle = globalThis.crypto.subtle;
const CURVE = { name: 'ECDH', namedCurve: 'P-256' };
const BLOCK = 4096; // padded, so the file's size says little about what is in it

export const toB64 = (buf) => { let s = ''; for (const b of new Uint8Array(buf)) s += String.fromCharCode(b); return btoa(s); };
export const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const random = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const pipe = async (data, stream) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer());

async function boxKey(privateKey, publicKey, epk, use) {
  const secret = await subtle.deriveBits({ name: 'ECDH', public: publicKey }, privateKey, 256);
  const base = await subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: epk, info: new TextEncoder().encode('nutriworld pantry v1') },
    base, { name: 'AES-GCM', length: 256 }, false, [use]);
}

// A new key pair, its private half locked with `pageKey` (an AES-GCM key).
export async function newLock(pageKey) {
  const pair = await subtle.generateKey(CURVE, true, ['deriveBits']);
  const iv = random(12);
  const data = await subtle.encrypt({ name: 'AES-GCM', iv }, pageKey, await subtle.exportKey('pkcs8', pair.privateKey));
  return { v: 1, pub: toB64(await subtle.exportKey('raw', pair.publicKey)), iv: toB64(iv), data: toB64(data) };
}

// A lock as one line of text, for copying out of the login page. Safe to share.
export const lockToCode = (lock) => ['pantry1', lock.pub, lock.iv, lock.data].join('.');
export function codeToLock(code) {
  const [kind, pub, iv, data, ...more] = code.replace(/\s+/g, '').split('.');
  const size = (s) => { try { return fromB64(s ?? '').length; } catch { return 0; } };
  if (kind !== 'pantry1' || more.length || size(pub) !== 65 || size(iv) !== 12 || size(data) < 100) throw new Error('That is not a whole pantry code. Copy it again.');
  return { v: 1, pub, iv, data };
}

// The private key out of a lock. Throws if `pageKey` is not the one that made it.
const openPrivate = async (lock, pageKey, algorithm, use) => subtle.importKey('pkcs8',
  await subtle.decrypt({ name: 'AES-GCM', iv: fromB64(lock.iv) }, pageKey, fromB64(lock.data)), algorithm, false, [use]);
export const openLock = (lock, pageKey) => openPrivate(lock, pageKey, CURVE, 'deriveBits');

// Signs with that same key. The pantry's server knows the public half, so a signature
// shows that the page is unlocked, and nothing secret is sent.
const SIGN = { name: 'ECDSA', namedCurve: 'P-256', hash: 'SHA-256' };
export async function openSigner(lock, pageKey) {
  const key = await openPrivate(lock, pageKey, SIGN, 'sign');
  return async (text) => toB64(await subtle.sign(SIGN, key, new TextEncoder().encode(text)));
}

export async function seal(pub, value) {
  const zipped = await pipe(new TextEncoder().encode(JSON.stringify(value)), new CompressionStream('gzip'));
  const padded = new Uint8Array(Math.ceil((zipped.length + 4) / BLOCK) * BLOCK);
  new DataView(padded.buffer).setUint32(0, zipped.length);
  padded.set(zipped, 4);
  const once = await subtle.generateKey(CURVE, false, ['deriveBits']);
  const epk = new Uint8Array(await subtle.exportKey('raw', once.publicKey));
  const to = await subtle.importKey('raw', fromB64(pub), CURVE, false, []);
  const iv = random(12);
  const data = await subtle.encrypt({ name: 'AES-GCM', iv }, await boxKey(once.privateKey, to, epk, 'encrypt'), padded);
  return { v: 1, epk: toB64(epk), iv: toB64(iv), data: toB64(data) };
}

export async function unseal(privateKey, box) {
  const epk = fromB64(box.epk);
  const from = await subtle.importKey('raw', epk, CURVE, false, []);
  const padded = new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: fromB64(box.iv) },
    await boxKey(privateKey, from, epk, 'decrypt'), fromB64(box.data)));
  const size = new DataView(padded.buffer).getUint32(0);
  return JSON.parse(new TextDecoder().decode(await pipe(padded.subarray(4, 4 + size), new DecompressionStream('gzip'))));
}
