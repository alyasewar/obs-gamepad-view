// Joy-Con 2 controllers, read through the Joy-Con Link app. No browser sees them by itself.
// The app sends each side's raw buttons and stick. This turns them into the names the drawings use.
import { PAIR, ALONE } from './joycon.js';
import { empty, findPad, kindOf, read } from './live.js';

// [byte, bit, what it is on the Joy-Con itself]
const BITS = {
  L: [[2, 1, 'down'], [2, 2, 'up'], [2, 4, 'right'], [2, 8, 'left'], [2, 16, 'sr'], [2, 32, 'sl'], [2, 64, 'bumper'], [2, 128, 'trigger'], [1, 1, 'minus'], [1, 8, 'click'], [1, 32, 'capture']],
  R: [[0, 1, 'y'], [0, 2, 'x'], [0, 4, 'b'], [0, 8, 'a'], [0, 16, 'sr'], [0, 32, 'sl'], [0, 64, 'bumper'], [0, 128, 'trigger'], [1, 2, 'plus'], [1, 4, 'click'], [1, 16, 'home'], [1, 64, 'chat']],
};
const bytes = (h) => h.match(/../g).map((v) => parseInt(v, 16));
/** What is held down on one side, and where its stick is: two 12-bit numbers, y counting upwards. */
export function decode(text) {
  const m = /^([LR]) ([0-9a-f]{6}) ([0-9a-f]{6})$/.exec(text); if (!m) return null;
  const b = bytes(m[2]), s = bytes(m[3]); return { side: m[1], held: BITS[m[1]].filter(([i, bit]) => b[i] & bit).map((v) => v[2]), x: s[0] | (s[1] & 15) << 8, y: s[1] >> 4 | s[2] << 4 };
}
/** Sticks do not rest at exactly 2048, nor reach equally far, so the middle and the reach are learned. */
export function stick() {
  let cx = 0, cy = 0, seen = 0, far = 1250;
  return (x, y) => {
    if (seen < 8 && Math.hypot(x - 2048, y - 2048) < 450) { seen++; cx += (x - cx) / seen; cy += (y - cy) / seen; }
    const mx = seen ? cx : 2048, my = seen ? cy : 2048, dx = x - mx, dy = my - y, d = Math.hypot(dx, dy); far = Math.min(1800, Math.max(far, d * 0.97));
    const k = Math.min(1, d / far); return k < 0.1 ? [0, 0] : [dx / d * (k - 0.1) / 0.9, dy / d * (k - 0.1) / 0.9];
  };
}
/** Both sides, or one held sideways with its rail on top, in the names of `joycon.js`. */
export function combine(sides) {
  const s = empty(), pair = sides.L && sides.R;
  for (const [side, v] of Object.entries(sides)) {
    if (!v) continue; const to = (pair ? PAIR : ALONE)[side];
    for (const h of v.held) { const part = h === 'click' ? (to.stick === 'left' ? 'l3' : 'r3') : to[h]; if (part) s.parts[part] = 1; }
    const [x, y] = pair ? [v.x, v.y] : side === 'L' ? [v.y, -v.x] : [-v.y, v.x];
    if (to.stick === 'left') { s.lx = x; s.ly = y; } else { s.rx = x; s.ry = y; }
  }
  return s;
}
/** Listens to the app, when the app opened this page. */
export function link() {
  const sides = { L: null, R: null }, sticks = {}; let status = null;
  const served = ['127.0.0.1', 'localhost'].includes(location.hostname) && location.port === '4873';
  if (served) {
    const from = new EventSource('/joycon');
    from.addEventListener('status', (e) => { const s = JSON.parse(e.data); for (const [side, on] of [['L', s.left], ['R', s.right]]) { if (!on) { sides[side] = null; delete sticks[side]; } else sides[side] ??= { held: [], x: 0, y: 0 }; } status = s; });
    from.addEventListener('input', (e) => { const d = decode(e.data); if (!d) return; const [x, y] = (sticks[d.side] ??= stick())(d.x, d.y); sides[d.side] = { held: d.held, x, y }; });
    from.onerror = () => { sides.L = sides.R = null; status = null; };
  }
  return { served, get status() { return status; }, get kind() { return sides.L && sides.R ? 'joycon2' : sides.L ? 'joycon2-l' : sides.R ? 'joycon2-r' : null; }, read: () => combine(sides) };
}
/** Whatever is connected, or null: { kind, id, state }. The app comes first, then the browser's own list. */
export function connected(app) {
  if (app.kind) return { kind: app.kind, id: app.kind, state: app.read() };
  const gp = findPad(); return gp && { kind: kindOf(gp), id: gp.id, state: read(gp) };
}
