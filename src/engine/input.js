// Keyboard, on-screen pad and tapping all end up here.
const KEYS = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
};
const held = [];
let quick = null; // a tap shorter than one frame still counts as one step
export const direction = () => { const d = held[held.length - 1] || quick; quick = null; return d; };
export const releaseAll = () => { held.length = 0; quick = null; };
const press = d => { if (!held.includes(d)) { held.push(d); quick = d; } };
const release = d => { const i = held.indexOf(d); if (i >= 0) held.splice(i, 1); };

/** A game screen should not zoom or open menus under the player's fingers. Text boxes still behave normally. */
export function noZoom() {
  const typing = e => e.target.closest?.('textarea, input');
  for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => { if (!typing(e)) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', e => { if (!typing(e)) e.preventDefault(); });
}
export function initInput({ onAct, onMenu, isWalking }) {
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !isWalking()) return;
    if (KEYS[e.key]) { press(KEYS[e.key]); e.preventDefault(); }
    else if (e.repeat) return;
    else if ([' ', 'Enter', 'z', 'Z'].includes(e.key)) { if (e.target.closest?.('#hud')) return; e.preventDefault(); onAct(); }
    else if (['Escape', 'm', 'M'].includes(e.key)) { e.preventDefault(); onMenu(); }
  });
  addEventListener('keyup', e => { if (KEYS[e.key]) release(KEYS[e.key]); });
  addEventListener('blur', releaseAll);
  noZoom();
  const pad = document.getElementById('pad');
  const follow = e => {
    const b = pad.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
    releaseAll();
    if (Math.hypot(x, y) > 10) press(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up'));
    pad.dataset.dir = held[0] || '';
  };
  pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); follow(e); e.preventDefault(); });
  pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) follow(e); });
  for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, () => { releaseAll(); pad.dataset.dir = ''; });
  document.getElementById('act').addEventListener('click', onAct);
  document.getElementById('menuBtn').addEventListener('click', onMenu);
}
