// The login page. Everything happens in the browser: the passcode unlocks the
// encrypted file and is never sent or stored. Reloading or signing out locks it.
import { cleanPasscode } from './passcode.js';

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
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const zipped = new Blob([await open(key, file.page)]).stream();
  return new Response(zipped.pipeThrough(new DecompressionStream('gzip'))).text();
}

let last = 0;
const active = () => { last = Date.now(); };
const lock = () => location.reload();
const checkIdle = () => { if (last && Date.now() - last > IDLE) lock(); };

function show(html) {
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
    const html = await unlock(input.value, await res.json());
    if (html) { input.value = ''; show(html); return; }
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
