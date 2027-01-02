// The Passkeys tab, shown once the page is unlocked.
import { esc } from './pantry/view.js';
import { openSigner } from './pantry/box.js';
import { canUse, ask, create, deviceName, forget, loadKeys, lockCopy, readInfo, saveKeys } from './passkeys.js';

const row = (k) => `<li><span><b>${esc(k.name)}</b>${k.added ? `<small>Added ${esc(k.added)}</small>` : ''}</span><button type="button" data-remove="${esc(k.id)}">Remove</button></li>`;

export const keysHtml = (rows, { name, half, able }) => `<div class="p-empty">
  <h1>Passkeys</h1>
  <p>Sign in with your face, fingerprint or screen lock. Your passcode keeps working as the backup.</p>
  ${rows.length ? `<ul class="k-list">${rows.map(row).join('')}</ul>` : '<p><b>No passkeys yet.</b></p>'}
  ${able ? `<form id="k-form"><label for="k-name">Name for this device</label><input id="k-name" value="${esc(name)}" maxlength="40" autocomplete="off" /><button id="k-add" type="submit">${half ? 'Finish' : 'Add a passkey on this device'}</button></form>` : '<p>This browser can’t use passkeys. Open this page in Safari or Chrome to add one.</p>'}
  <p id="k-say" role="status"></p></div>`;

// `raw` is the page's key as bytes. It is here only while the page is unlocked.
export async function openKeys(panel, { raw, key, lockFile }) {
  const find = (id) => document.getElementById(id);
  const say = (text) => { find('k-say').textContent = text; };
  let rows = [], name = deviceName(navigator.userAgent), half = null, sign;
  const draw = (text = '') => { panel.innerHTML = keysHtml(rows, { name, half, able: canUse() }); find('k-form')?.addEventListener('submit', add); say(text); };
  const load = async () => { rows = await Promise.all((await loadKeys()).keys.map(async (k) => ({ id: k.id, ...await readInfo(key, k) }))); };
  const plain = '<div class="p-empty"><h1>Passkeys</h1><p>';

  async function add(event) {
    event.preventDefault();
    const button = find('k-add');
    name = find('k-name').value.trim() || name;
    button.disabled = true;
    try {
      half ??= await create(rows.map((r) => r.id));
      if (!half.able) {
        forget(half.id);
        half = null;
        draw('This device made a passkey that can’t unlock an encrypted page, so it was not added. Keep using your passcode here.');
        return;
      }
      if (!half.secret) {
        say('One more time, to finish.');
        half.secret = (await ask([half.id])).secret;
        if (!half.secret) { forget(half.id); half = null; draw('This device can’t unlock an encrypted page with a passkey. Keep using your passcode here.'); return; }
      }
      const added = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const copy = await lockCopy(half, raw, key, { name, added });
      await saveKeys(sign, (keys) => [...keys.filter((k) => k.id !== copy.id), copy]);
      half = null;
      await load().catch(() => { rows.push({ id: copy.id, name, added }); });
      draw('Added. Next time, tap “Sign in with a passkey”.');
    } catch (e) {
      const why = e.name === 'InvalidStateError' ? 'This device already has a passkey here.'
        : half ? 'Almost done. Tap Finish to complete it.'
        : e.name === 'NotAllowedError' ? 'Cancelled. Nothing was added.' : 'That did not work. Nothing was added.';
      draw(why);
    }
  }

  panel.addEventListener('click', async (event) => {
    const id = event.target.dataset?.remove;
    if (!id || !confirm('Remove this passkey? That device will need the passcode, or a new passkey.')) return;
    event.target.disabled = true;
    try {
      await saveKeys(sign, (keys) => keys.filter((k) => k.id !== id));
      forget(id);
      rows = rows.filter((r) => r.id !== id);
      draw('Removed.');
    } catch { draw('It could not be removed. Check your connection and try again.'); }
  });

  try { sign = await openSigner(await lockFile, key); } catch { panel.innerHTML = `${plain}Set up your pantry first, in the Pantry tab. Then you can add a passkey here.</p></div>`; return; }
  try { await load(); } catch { panel.innerHTML = `${plain}Passkeys could not be loaded. Your passcode still works. Sign out and try again later.</p></div>`; return; }
  draw();
}
