// The login page. Everything happens in the browser: the passcode or a passkey unlocks
// the encrypted file, and neither is sent or stored. Reloading or signing out locks it.
import { cleanPasscode } from './passcode.js';
import { lockToCode, newLock, openLock, unseal } from './pantry/box.js';
import { today } from './pantry/ledger.js';
import { getJson, readLive, readStock } from './pantry/live.js';
import { pantryHtml } from './pantry/view.js';
import { wireTicks } from './pantry/ticks.js';
import { ask, canUse, loadKeys, unlockWith } from './passkeys.js';
import { openKeys } from './passkeys-view.js';

const IDLE = 2 * 60 * 60 * 1000;
const $ = (id) => document.getElementById(id);
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const open = (key, box) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(box.iv) }, key, bytes(box.data));

// The page's key, as bytes, out of the copy that the passcode locks. Null for a wrong passcode.
async function unlock(passcode, file) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(cleanPasscode(passcode)), 'PBKDF2', false, ['deriveKey']);
  const wrap = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(file.key.salt), iterations: file.key.rounds },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  try { return new Uint8Array(await open(wrap, file.key)); } catch { return null; }
}

async function openPage(raw, file) {
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  const zipped = new Blob([await open(key, file.page)]).stream();
  return { key, raw, html: await new Response(zipped.pipeThrough(new DecompressionStream('gzip'))).text() };
}

const shelf = $('pantry');
const keysPanel = $('keys');
const tell = (html) => { shelf.innerHTML = `<div class="p-empty">${html}</div>`; };

// Makes the pantry's lock here, in the browser. The code it shows holds the public
// key and a locked private key, so it is safe to send. The page's key stays here.
function offerSetUp(key, why) {
  tell(`<h1>Set up your pantry</h1><p>${why}</p><p>Tap the button, then copy the code and send it to Claude. The code is safe to share, and it doesn't hold your passcode.</p>
    <button id="p-make" type="button">Make the code</button>
    <div id="p-made" hidden><label for="p-code">Your code</label><textarea id="p-code" rows="6" readonly></textarea><button id="p-copy" type="button">Copy the code</button><p id="p-say" role="status"></p></div>`);
  $('p-make').addEventListener('click', async () => {
    $('p-make').disabled = true;
    $('p-code').value = lockToCode(await newLock(key));
    $('p-make').hidden = true;
    $('p-made').hidden = false;
  });
  $('p-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('p-code').value); $('p-say').textContent = 'Copied. Now paste it to Claude.'; } catch {
      $('p-code').select();
      $('p-say').textContent = 'Press and hold the code to copy it.';
    }
  });
}

async function openPantry(key, lockLoad) {
  let lockFile, mine, stock;
  const noLoad = () => tell('<p>The pantry could not be loaded. Check your connection, sign out and try again.</p>');
  try { lockFile = await lockLoad; } catch { noLoad(); return; }
  if (!lockFile) { offerSetUp(key, 'This is done once.'); return; }
  try { mine = await openLock(lockFile, key); } catch { offerSetUp(key, 'Your passcode has changed, so the pantry needs a new code.'); return; }
  const open = (box) => unseal(mine, box);
  try { stock = await readStock(open, shelf.dataset.file); } catch (e) {
    if (e.cause === 'load') noLoad(); else tell('<p>Your stock is being sealed again. Try again in a few minutes.</p>');
    return;
  }
  if (!stock) { tell('<p>Nothing has been counted yet.</p>'); return; }
  let shown;
  const draw = () => {
    const date = today(), mark = `${date} ${stock.live} ${stock.seal}`;
    if (shown === mark) return;
    const top = shelf.scrollTop;
    shown = mark;
    shelf.innerHTML = pantryHtml(stock.ledger, date, { old: !stock.live });
    wireTicks(shelf, date);
    shelf.scrollTop = top;
  };
  // The day can change and the stock can be updated while the page is open.
  const look = async () => {
    draw();
    if (document.hidden) return;
    stock = await readLive(open) ?? stock;
    draw();
  };
  draw();
  setInterval(look, 60000);
  document.addEventListener('visibilitychange', look);
}

const tabs = [...document.querySelectorAll('.tabs button')];
tabs.forEach((tab) => tab.addEventListener('click', () => {
  tabs.forEach((t) => t.setAttribute('aria-pressed', t === tab));
  shelf.hidden = tab.id !== 'tab-pantry';
  keysPanel.hidden = tab.id !== 'tab-keys';
  document.querySelector('#room iframe').hidden = tab.id !== 'tab-page';
}));

let last = 0;
const active = () => { last = Date.now(); };
const lock = () => location.reload();
const checkIdle = () => { if (last && Date.now() - last > IDLE) lock(); };

function show({ html, key, raw }) {
  const frame = document.createElement('iframe');
  frame.title = 'Your page';
  frame.addEventListener('load', () => {
    const doc = frame.contentDocument;
    ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((e) => doc.addEventListener(e, active, { passive: true }));
    doc.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  });
  frame.srcdoc = html;
  $('room').append(frame);
  $('gate').remove();
  $('room').hidden = false;
  document.body.classList.add('in');
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((e) => document.addEventListener(e, active, { passive: true }));
  const lockFile = getJson(shelf.dataset.key);
  openPantry(key, lockFile);
  openKeys(keysPanel, { raw, key, lockFile });
  active();
  setInterval(checkIdle, 60000);
  document.addEventListener('visibilitychange', checkIdle);
}

const say = (text, err = false) => { $('msg').textContent = text; $('msg').classList.toggle('err', err); };

// Signs in with what `getRaw` finds: the page's key, or null when it is not the right one.
async function signIn(getRaw, wrong) {
  const buttons = [$('enter'), $('passkey')];
  buttons.forEach((b) => { b.disabled = true; });
  say('Lighting the lantern…');
  try {
    const load = async () => {
      const res = await fetch(document.body.dataset.file, { cache: 'no-cache' });
      if (!res.ok) throw new Error(res.status);
      return res.json();
    };
    const { raw, file } = await getRaw(load);
    const opened = raw && await openPage(raw, file).catch(() => null);
    if (opened) { $('passcode').value = ''; show(opened); return; }
    wrong();
  } catch (e) {
    say(e.name === 'NotAllowedError' ? 'Passkey cancelled. Try again, or use your passcode.' : 'Could not open it. Check your connection and try again.', e.name !== 'NotAllowedError');
  }
  buttons.forEach((b) => { b.disabled = false; });
}

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('passcode');
  if (!input.value.trim()) { say('Type your passcode first.', true); input.focus(); return; }
  return signIn(async (load) => { const file = await load(); return { file, raw: await unlock(input.value, file) }; },
    () => { say('That passcode is not right. Try again.', true); input.select(); });
});

// The button shows only when a passkey was added and this browser can use one.
if (canUse()) loadKeys().then(({ keys }) => {
  if (!keys.length) return;
  $('by-passkey').hidden = false;
  // The phone asks first, straight from the tap, because some browsers insist on that.
  $('passkey').addEventListener('click', () => signIn(async (load) => {
    const raw = await unlockWith(keys, await ask(keys.map((k) => k.id)));
    return { raw, file: raw && await load() };
  }, () => say('That passkey could not open the page. Use your passcode, then add the passkey again.', true)));
}).catch(() => {}); // the passcode still works

$('show').addEventListener('click', () => {
  const hidden = $('passcode').type === 'password';
  $('passcode').type = hidden ? 'text' : 'password';
  $('show').textContent = hidden ? 'Hide' : 'Show';
});
$('out').addEventListener('click', lock);
// Never bring back an unlocked page from the browser's back/forward cache.
addEventListener('pageshow', (e) => { if (e.persisted && last) lock(); });
