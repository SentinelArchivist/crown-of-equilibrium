// Getting text out of the game: the phone's share sheet first, then an ordinary download, then copy and paste.
import { el, button, toast } from './engine/ui.js';

export const isPhoneApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isInstalled = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

/** Offers a file through the share sheet or as a download. Resolves to 'sent', 'stopped' (the player changed their mind) or 'failed'. */
export async function sendFile(name, text) {
  const tries = [new File([text], name, { type: name.endsWith('.json') ? 'application/json' : 'text/plain' }), new File([text], name.replace(/\.json$/, '.txt'), { type: 'text/plain' })];
  const file = tries.find(f => { try { return navigator.canShare?.({ files: [f] }); } catch { return false; } });
  if (file) { try { await navigator.share({ files: [file] }); return 'sent'; } catch (e) { if (e?.name === 'AbortError') return 'stopped'; } }
  // Installed iPhone apps cannot be relied on to download a file, so do not pretend that they did.
  if (isPhoneApple()) return 'failed';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return 'sent';
}
export async function copyText(text, box) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* try the older way */ }
  try { box.focus(); box.setSelectionRange(0, box.value.length); return document.execCommand('copy'); } catch { return false; }
}
/** A Send button, a Copy button and, if either fails, the text itself to copy by hand. */
export function sender(name, getText, words) {
  const d = el('div', 'opts'), box = el('textarea'); box.readOnly = true; box.hidden = true; box.setAttribute('aria-label', words.box);
  const reveal = () => { box.value = getText(); box.hidden = false; };
  d.append(button(words.send, async () => { const r = await sendFile(name, getText()); if (r === 'sent') toast(words.done); if (r === 'failed') { reveal(); toast('Sending did not work here. Copy the text instead.'); } }),
    button(words.copy, async () => { reveal(); toast(await copyText(box.value, box) ? 'Copied. Paste it wherever you like.' : 'Press and hold the text below, then choose Copy.'); }), box);
  return d;
}
