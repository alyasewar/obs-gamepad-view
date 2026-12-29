// Shared by the overlay and the menu: puts a pad on the page and keeps it in step with a real one.
import { PADS, drawPad, themeFor } from './pads.js';

const ORDER = ['face_down', 'face_right', 'face_left', 'face_up', 'bumper_l', 'bumper_r', 'trigger_l', 'trigger_r', 'back', 'start', 'l3', 'r3', 'dpad_up', 'dpad_down', 'dpad_left', 'dpad_right', 'guide', 'touchpad'];
// Nintendo pads use the slot after Home for Capture, then the four buttons on the Joy-Con rails.
const NINTENDO = [...ORDER.slice(0, 17), 'capture', 'sl_l', 'sr_l', 'sl_r', 'sr_r'];
export const empty = () => ({ parts: {}, lx: 0, ly: 0, rx: 0, ry: 0 });

/** Which drawing suits a connected pad, from the name and maker number the browser reports. */
export function kindOf(gp) {
  const s = gp.id.toLowerCase();
  if (/0ce6|0df2|dualsense/.test(s)) return 'ps5';
  if (/054c|dualshock|wireless controller/.test(s) && !/xbox/.test(s)) return 'ps4';
  if (/joy-con|057e.*200[67e]/.test(s)) return /l\+r|l\/r|200e/.test(s) ? 'joycon' : /\(l\)|2006/.test(s) ? 'joycon-l' : 'joycon-r';
  if (/057e|pro controller|switch/.test(s)) return 'switch';
  if (/2dc8|8bitdo|snes/.test(s)) return 'retro';
  return 'xbox';
}
export function findPad() {
  const all = [...(navigator.getGamepads?.() || [])].filter((g) => g && g.connected), pair = all.find((g) => /joy-con l\+r/i.test(g.id));
  if (pair) return pair;
  return all.find((g) => g.mapping === 'standard') || all[0] || null;
}
/** Sticks rest slightly off centre on worn pads; ignore that and stretch the rest back to full travel. */
function settle(x = 0, y = 0) {
  const m = Math.hypot(x, y);
  if (m < 0.1) return [0, 0];
  const k = Math.min(1, (m - 0.1) / 0.88) / m;
  return [x * k, y * k];
}
export function read(gp) {
  const s = empty(), order = /057e|joy-con/i.test(gp.id) ? NINTENDO : ORDER;
  // Triggers count as pressed after a few percent of travel, so only their value says how far they are pulled.
  gp.buttons.forEach((b, i) => { if (order[i]) s.parts[order[i]] = i === 6 || i === 7 ? b.value : Math.max(b.value, b.pressed ? 1 : 0); });
  [s.lx, s.ly] = settle(gp.axes[0], gp.axes[1]); [s.rx, s.ry] = settle(gp.axes[2], gp.axes[3]);
  return s;
}
/** Someone playing, for when no pad is plugged in. */
export function pretend(ms) {
  const t = ms / 1000, s = empty(), tap = (n, every, at, len = 0.16) => { const k = (t + every - at) % every; if (k < len) s.parts[n] = 1; };
  s.lx = Math.sin(t * 1.3) * Math.min(1, 0.6 + 0.5 * Math.sin(t * 0.4)); s.ly = -Math.abs(Math.cos(t * 0.9)) * 0.9;
  s.rx = Math.sin(t * 2.1) * Math.max(0, Math.sin(t * 0.7)); s.ry = Math.cos(t * 1.7) * 0.4 * Math.max(0, Math.sin(t * 0.7));
  s.parts.trigger_r = Math.max(0, Math.sin(t * 1.1)) ** 0.5; s.parts.trigger_l = Math.max(0, Math.sin(t * 0.6 + 2)) ** 2;
  tap('face_down', 1.9, 0.3); tap('face_down', 1.9, 0.62); tap('face_left', 2.7, 1.1, 0.3); tap('face_right', 4.3, 2.2); tap('face_up', 5.1, 3.6, 0.24);
  tap('bumper_l', 3.7, 1.5, 0.5); tap('bumper_r', 3.1, 0.6, 0.2); tap('dpad_right', 6.1, 4.2); tap('dpad_up', 6.1, 4.6); tap('l3', 7.3, 5, 0.4);
  return s;
}

/** Draws the pad into `host` and returns { set(state), pad }. */
export function mount(host, padId, themeId, accent) {
  const pad = PADS.find((p) => p.id === padId) || PADS[0], d = drawPad(pad, themeFor(pad, themeId, accent));
  const parts = Object.entries(d.parts).map(([n, p]) => `<g class="part" data-part="${n}" style="opacity:0">${p.down}</g>`).join('');
  const sticks = Object.entries(d.sticks).map(([n, s]) => `<g class="stick" data-stick="${n}" transform="translate(${s.at})"><g>${s.up}</g><g style="opacity:0">${s.down}</g></g>`).join('');
  host.innerHTML = `<svg viewBox="0 0 1000 700" role="img" aria-label="${pad.name} controller">${d.defs}${d.base}${parts}${sticks}</svg>`;
  const pe = Object.fromEntries([...host.querySelectorAll('.part')].map((e) => [e.dataset.part, e])), se = Object.fromEntries([...host.querySelectorAll('.stick')].map((e) => [e.dataset.stick, e]));
  const now = {}, was = {};
  let last = 0;
  // Quick on, slower off, so a fast tap can still be seen on a stream.
  const ease = (k, to, dt) => { const v = now[k] || 0; return (now[k] = to > v ? Math.min(to, v + dt / 45) : Math.max(to, v - dt / 130)); };
  return { pad, set(s) {
    const t = performance.now(), dt = Math.min(100, t - last); last = t;
    for (const [n, el] of Object.entries(pe)) { const v = ease(n, s.parts[n] || 0, dt); if (was[n] !== v) { el.style.opacity = v; was[n] = v; } }
    for (const [n, el] of Object.entries(se)) {
      const x = n === 'left' ? s.lx : s.rx, y = n === 'left' ? s.ly : s.ry, at = d.sticks[n].at, v = ease(n, s.parts[n === 'left' ? 'l3' : 'r3'] || 0, dt);
      const m = `translate(${(at[0] + x * d.travel).toFixed(1)} ${(at[1] + y * d.travel).toFixed(1)})`;
      if (was[n] !== m) el.setAttribute('transform', was[n] = m);
      if (was[n + 'v'] !== v) el.lastElementChild.style.opacity = was[n + 'v'] = v;
    }
  } };
}
