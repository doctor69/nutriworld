// Where the page reads the stock. The pantry's server has the newest sealed copy.
// The copy published with the site is the backup, and may be older.
export const SERVER = 'https://nutriworld-pantry.enterprisebizz.workers.dev';
const WAIT = 6000;

// A missing file is null, which is not an error.
export async function getJson(url, wait) {
  const res = await fetch(url, { cache: 'no-cache', ...(wait && { signal: AbortSignal.timeout(wait) }) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(res.status);
  return res.json();
}

// The server's copy, or null when it can't be had. `open` unseals a box.
export async function readLive(open, get = getJson) {
  try {
    const box = await get(`${SERVER}/pantry.json`, WAIT);
    return box && { ledger: await open(box), seal: box.iv, live: true };
  } catch { return null; }
}

// Throws { cause: 'load' } when neither copy can be fetched, and { cause: 'open' }
// when the backup is sealed for another key. Null means nothing was counted yet.
export async function readStock(open, backup, get = getJson) {
  const live = await readLive(open, get);
  if (live) return live;
  let box;
  try { box = await get(backup); } catch { throw new Error('No copy could be loaded.', { cause: 'load' }); }
  if (!box) return null;
  try { return { ledger: await open(box), seal: box.iv, live: false }; } catch { throw new Error('The copy could not be opened.', { cause: 'open' }); }
}
