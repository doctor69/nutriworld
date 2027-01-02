// Passkeys for the login page. A passkey gives a secret of its own (WebAuthn's "prf"),
// and that secret locks a copy of the page's key. The server keeps the locked copies.
// It never gets the secret, the page's key or the passcode, so it can't open anything.
import { fromB64, toB64 } from './pantry/box.js';
import { SERVER, getJson } from './pantry/live.js';

const LIST = `${SERVER}/passkeys.json`;
const subtle = globalThis.crypto.subtle;
const utf8 = (s) => new TextEncoder().encode(s);
const random = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const PRF = { eval: { first: utf8('nutriworld lantern passkey v1') } };

export const canUse = () => typeof PublicKeyCredential === 'function' && !!navigator.credentials;
// { v, keys: [{ id, key, info }] }. Throws when the server can't be reached.
export const loadKeys = async () => await getJson(LIST, 6000) ?? { v: 0, keys: [] };

const lockWith = async (key, data) => { const iv = random(12); return { iv: toB64(iv), data: toB64(await subtle.encrypt({ name: 'AES-GCM', iv }, key, data)) }; };
const openWith = (key, box) => subtle.decrypt({ name: 'AES-GCM', iv: fromB64(box.iv) }, key, fromB64(box.data));
const secretKey = async (secret) => subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: utf8('nutriworld page key v1') },
  await subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);

const site = () => location.hostname;
const credentials = (ids) => ids.map((id) => ({ type: 'public-key', id: fromB64(id) }));

// Asks for one of these passkeys. Answers which one it was, and its secret if it has one.
export async function ask(ids) {
  const got = await navigator.credentials.get({ publicKey: {
    challenge: random(32), rpId: site(), userVerification: 'required', allowCredentials: credentials(ids), extensions: { prf: PRF },
  } });
  return { id: toB64(got.rawId), secret: got.getClientExtensionResults().prf?.results?.first };
}

// The page's key, out of the copy locked for the passkey that was used. Null if it doesn't open.
export async function unlockWith(keys, { id, secret }) {
  const mine = keys.find((k) => k.id === id);
  if (!mine || !secret) return null;
  try { return new Uint8Array(await openWith(await secretKey(secret), mine.key)); } catch { return null; }
}

// A new passkey on this device. Some phones give its secret at once, others when it is
// next used. `able` is false when this passkey can't hold a secret at all.
export async function create(ids) {
  const made = await navigator.credentials.create({ publicKey: {
    challenge: random(32), rp: { id: site(), name: 'nutriworld' },
    user: { id: random(16), name: 'Lantern', displayName: 'Lantern' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'required' },
    excludeCredentials: credentials(ids), extensions: { prf: PRF },
  } });
  const prf = made.getClientExtensionResults().prf;
  return { id: toB64(made.rawId), secret: prf?.results?.first, able: !!(prf?.enabled || prf?.results?.first) };
}

export const lockCopy = async ({ id, secret }, raw, pageKey, info) => ({ id, key: await lockWith(await secretKey(secret), raw), info: await lockWith(pageKey, utf8(JSON.stringify(info))) });
export const readInfo = async (pageKey, k) => { try { return JSON.parse(new TextDecoder().decode(await openWith(pageKey, k.info))); } catch { return { name: 'Unknown device' }; } };

// Changes the list on the server. If another device changed it meanwhile, it is done again on the newer list.
export async function saveKeys(sign, change) {
  for (let i = 0; i < 3; i++) {
    const { v, keys } = await loadKeys();
    const body = JSON.stringify({ v, keys: change(keys) });
    const res = await fetch(LIST, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body, signed: await sign(`nutriworld passkeys\n${body}`) }) });
    if (res.ok) return;
    if (res.status !== 409) throw new Error(res.status);
  }
  throw new Error(409);
}

// Tells the phone that a passkey no longer works here, where the browser can.
export const forget = async (id) => { try { await PublicKeyCredential.signalUnknownCredential({ rpId: site(), credentialId: id.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }); } catch { /* the user can delete it on the phone */ } };

export const deviceName = (agent) => (/iPhone/.test(agent) ? 'iPhone' : /iPad/.test(agent) ? 'iPad' : /Android/.test(agent) ? 'Android phone' : /Mac/.test(agent) ? 'Mac' : /Windows/.test(agent) ? 'Windows PC' : 'My device');
