// The login page. Everything happens in the browser: the passcode unlocks the
// encrypted file and is never sent or stored. Reloading or signing out locks it.
import { cleanPasscode } from './passcode.js';
import { lockToCode, newLock, openLock, unseal } from './pantry/box.js';
import { today } from './pantry/ledger.js';
import { getJson, readLive, readStock } from './pantry/live.js';
import { pantryHtml } from './pantry/view.js';
import { wireTicks } from './pantry/ticks.js';

const IDLE = 2 * 60 * 60 * 1000;
const $ = (id) => document.getElementById(id);
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const open = (key, box) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(box.iv) }, key, bytes(box.data));

async function unlock(passcode, file) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(cleanPasscode(passcode)), 'PBKDF2', false, ['deriveKey']);
  const wrap = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(file.key.salt), iterations: file.key.rounds },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let raw;
  try { raw = await open(wrap, file.key); } catch { return null; } // wrong passcode
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  const zipped = new Blob([await open(key, file.page)]).stream();
  return { key, html: await new Response(zipped.pipeThrough(new DecompressionStream('gzip'))).text() };
}

const shelf = $('pantry');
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

async function openPantry(key) {
  let lockFile, mine, stock;
  const noLoad = () => tell('<p>The pantry could not be loaded. Check your connection, sign out and try again.</p>');
  try { lockFile = await getJson(shelf.dataset.key); } catch { noLoad(); return; }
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
  document.querySelector('#room iframe').hidden = !shelf.hidden;
}));

let last = 0;
const active = () => { last = Date.now(); };
const lock = () => location.reload();
const checkIdle = () => { if (last && Date.now() - last > IDLE) lock(); };

function show({ html, key }) {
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
  openPantry(key);
  active();
  setInterval(checkIdle, 60000);
  document.addEventListener('visibilitychange', checkIdle);
}

const say = (text, err = false) => { $('msg').textContent = text; $('msg').classList.toggle('err', err); };

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = $('passcode');
  if (!input.value.trim()) { say('Type your passcode first.', true); input.focus(); return; }
  $('enter').disabled = true;
  say('Lighting the lantern…');
  try {
    const res = await fetch(document.body.dataset.file, { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    const opened = await unlock(input.value, await res.json());
    if (opened) { input.value = ''; show(opened); return; }
    say('That passcode is not right. Try again.', true);
    input.select();
  } catch {
    say('Could not open it. Check your connection and try again.', true);
  }
  $('enter').disabled = false;
});

$('show').addEventListener('click', () => {
  const hidden = $('passcode').type === 'password';
  $('passcode').type = hidden ? 'text' : 'password';
  $('show').textContent = hidden ? 'Hide' : 'Show';
});
$('out').addEventListener('click', lock);
// Never bring back an unlocked page from the browser's back/forward cache.
addEventListener('pageshow', (e) => { if (e.persisted && last) lock(); });
