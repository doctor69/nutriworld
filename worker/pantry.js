// The pantry's small server, a Cloudflare Worker named nutriworld-pantry. It hands
// out the sealed stock, which only the login page can open. It never selects the
// plain stock that sits in the same database, and it answers nothing else.
// The stock is written through the Cloudflare account alone (scripts/pantry-cloud.mjs).
// Bindings: DB, the D1 database nutriworld-pantry.
//
//   CREATE TABLE stock (id INTEGER PRIMARY KEY CHECK (id = 1), version INTEGER NOT NULL,
//     ledger TEXT NOT NULL, stores TEXT NOT NULL, cart TEXT NOT NULL, sealed TEXT, updated TEXT NOT NULL);
//   INSERT INTO stock VALUES (1, 0, '', '', '', NULL, datetime('now'));
const SITE = 'https://doctor69.github.io';
const HEADERS = { 'Access-Control-Allow-Origin': SITE, Vary: 'Origin', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
const empty = (status) => new Response(null, { status, headers: HEADERS });

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname !== '/pantry.json') return empty(404);
    if (request.method !== 'GET' && request.method !== 'HEAD') return empty(405);
    try {
      const row = await env.DB.prepare('SELECT version, sealed FROM stock WHERE id = 1').first();
      if (!row?.sealed) return empty(404);
      const headers = { ...HEADERS, 'Content-Type': 'application/json', ETag: `"${row.version}"` };
      const same = (request.headers.get('If-None-Match') ?? '').replace(/^W\//, '') === headers.ETag;
      return new Response(same || request.method === 'HEAD' ? null : row.sealed, { status: same ? 304 : 200, headers });
    } catch { return empty(503); } // the reason stays inside
  },
};
