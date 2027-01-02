// The pantry's small server, a Cloudflare Worker named nutriworld-pantry.
//
// GET /pantry.json    the sealed stock, which only the unlocked login page can open. The
//                     plain stock sits in the same database, and nothing here selects it.
//                     It is written through the Cloudflare account alone (scripts/pantry-cloud.mjs).
// GET /passkeys.json  the login page's key, locked once for each passkey. Only the passkey
//                     itself can open its copy. Names and dates are sealed too.
// PUT /passkeys.json  replaces that list. It takes only what the unlocked page has signed,
//                     and a signature works once, because each save moves the version on.
//
// Bindings: DB, the D1 database nutriworld-pantry. PUB, the "pub" of public/pantry-key.json
// (a new pantry lock needs the new one here).
//
//   CREATE TABLE stock (id INTEGER PRIMARY KEY CHECK (id = 1), version INTEGER NOT NULL,
//     ledger TEXT NOT NULL, stores TEXT NOT NULL, cart TEXT NOT NULL, sealed TEXT, updated TEXT NOT NULL);
//   INSERT INTO stock VALUES (1, 0, '', '', '', NULL, datetime('now'));
//   CREATE TABLE passkeys (id INTEGER PRIMARY KEY CHECK (id = 1), version INTEGER NOT NULL, keys TEXT NOT NULL);
//   INSERT INTO passkeys VALUES (1, 0, '[]');
const SITE = 'https://doctor69.github.io';
const HEADERS = { 'Access-Control-Allow-Origin': SITE, Vary: 'Origin', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
const MOST = 20000; // characters in a save
const empty = (status, more) => new Response(null, { status, headers: { ...HEADERS, ...more } });
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

function send(request, version, text) {
  const headers = { ...HEADERS, 'Content-Type': 'application/json', ETag: `"${version}"` };
  const same = (request.headers.get('If-None-Match') ?? '').replace(/^W\//, '') === headers.ETag;
  return new Response(same || request.method === 'HEAD' ? null : text, { status: same ? 304 : 200, headers });
}

// Only the fields the page reads, each a short base64 text.
const b64 = (s, most) => (typeof s === 'string' && s.length <= most && /^[A-Za-z0-9+/]+=*$/.test(s) ? s : null);
const box = (x, most) => { const iv = b64(x?.iv, 16), data = b64(x?.data, most); return iv && data ? { iv, data } : null; };
function cleanKeys(keys) {
  if (!Array.isArray(keys) || keys.length > 10) return null;
  const clean = keys.map((k) => ({ id: b64(k?.id, 1400), key: box(k?.key, 64), info: box(k?.info, 400) }));
  return clean.every((k) => k.id && k.key && k.info) ? clean : null;
}

async function save(request, env) {
  if (!(Number(request.headers.get('Content-Length')) <= MOST)) return empty(413);
  let body, signed, next;
  try {
    const text = await request.text();
    if (text.length > MOST) return empty(413);
    ({ body, signed } = JSON.parse(text));
    const algorithm = { name: 'ECDSA', namedCurve: 'P-256', hash: 'SHA-256' };
    const pub = await crypto.subtle.importKey('raw', bytes(env.PUB), algorithm, false, ['verify']);
    if (!await crypto.subtle.verify(algorithm, pub, bytes(signed), new TextEncoder().encode(`nutriworld passkeys\n${body}`))) return empty(403);
    next = JSON.parse(body);
  } catch { return empty(400); }
  const keys = cleanKeys(next.keys);
  if (!keys || !Number.isInteger(next.v)) return empty(400);
  const saved = await env.DB.prepare('UPDATE passkeys SET version = version + 1, keys = ? WHERE id = 1 AND version = ? RETURNING version').bind(JSON.stringify(keys), next.v).first();
  return saved ? empty(204) : empty(409);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url), { method } = request;
    const read = method === 'GET' || method === 'HEAD';
    try {
      if (pathname === '/pantry.json') {
        if (!read) return empty(405);
        const row = await env.DB.prepare('SELECT version, sealed FROM stock WHERE id = 1').first();
        return row?.sealed ? send(request, row.version, row.sealed) : empty(404);
      }
      if (pathname === '/passkeys.json') {
        if (method === 'PUT') return await save(request, env);
        if (method === 'OPTIONS') return empty(204, { 'Access-Control-Allow-Methods': 'GET, PUT', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' });
        if (!read) return empty(405);
        const row = await env.DB.prepare('SELECT version, keys FROM passkeys WHERE id = 1').first();
        return row ? send(request, row.version, `{"v":${row.version},"keys":${row.keys}}`) : empty(404);
      }
      return empty(404);
    } catch { return empty(503); } // the reason stays inside
  },
};
