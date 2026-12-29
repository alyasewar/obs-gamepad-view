// "Only presses": each button on its own, shown while it is held and for a moment after.
// Icons are drawn around 0,0 inside a 120 x 120 tile. tools/sheets.mjs also writes them out for the plugin.
import { glyph, hi, lo, lum, mix, on, sideColour } from './pads.js';

export const TILE = 120;
// Letters as strokes, so nothing depends on which fonts OBS has. Each is 12 wide and 20 tall.
const STROKES = { L: 'M-5,-10V10H6', R: 'M-6,10V-10H1C8,-10 8,1 1,1H-6M0,1L7,10', B: 'M-6,-10V10H1C9,10 9,-1 1,-1H-6M1,-1C7,-1 7,-10 0,-10H-6', T: 'M-7,-10H7M0,-10V10', Z: 'M-6,-10H6L-6,10H7', S: 'M6,-7C3,-12 -6,-11 -6,-5C-6,2 7,-2 7,5C7,12 -4,12 -7,7', 1: 'M-4,-6L1,-10V10', 2: 'M-6,-6C-5,-12 6,-12 6,-5C6,0 -2,5 -6,10H7', 3: 'M-6,-8C-2,-12 6,-11 6,-5C6,-1 2,-0.5 -1,-0.5C3,-0.5 7,1 7,5C7,12 -4,12 -7,8' };
const word = (s, c, k = 1.25) => `<g transform="scale(${k})" fill="none" stroke="${c}" stroke-width="${4.6 / k * 1.1}" stroke-linecap="round" stroke-linejoin="round">${[...s].map((l, i) => `<path transform="translate(${(i - (s.length - 1) / 2) * 19} 0)" d="${STROKES[l]}"/>`).join('')}</g>`;

const SONY = { bumper_l: 'L1', bumper_r: 'R1', trigger_l: 'L2', trigger_r: 'R2', left: 'L', right: 'R', l3: 'L3', r3: 'R3' };
const NAMES = {
  xbox: { bumper_l: 'LB', bumper_r: 'RB', trigger_l: 'LT', trigger_r: 'RT', left: 'L', right: 'R', l3: 'LS', r3: 'RS' }, ps5: SONY, ps4: SONY,
  switch: { bumper_l: 'L', bumper_r: 'R', trigger_l: 'ZL', trigger_r: 'ZR', left: 'L', right: 'R', l3: 'LS', r3: 'RS' },
  retro: { bumper_l: 'L', bumper_r: 'R' },
  'joycon-l': { bumper_l: 'SL', bumper_r: 'SR', back: 'L', trigger_l: 'ZL', left: '', l3: 'LS' },
  'joycon-r': { bumper_l: 'SL', bumper_r: 'SR', back: 'R', trigger_r: 'ZR', left: '', l3: 'RS' },
};
NAMES['joycon2-l'] = NAMES['joycon-l']; NAMES['joycon2-r'] = NAMES['joycon-r'];
NAMES.joycon2 = NAMES.joycon = { ...NAMES.switch, sl_l: 'SL', sr_l: 'SR', sl_r: 'SL', sr_r: 'SR' };

const box = (l, t, r, b, tl, tr, br, bl) => `M${l},${t + tl}Q${l},${t} ${l + tl},${t}H${r - tr}Q${r},${t} ${r},${t + tr}V${b - br}Q${r},${b} ${r - br},${b}H${l + bl}Q${l},${b} ${l},${b - bl}Z`;
const SHOULDER = box(-52, -26, 52, 26, 34, 14, 12, 12), TRIGGER = box(-40, -48, 40, 44, 40, 22, 14, 14), PLAIN = box(-46, -26, 46, 26, 15, 15, 15, 15);
const ARC = 'M-26,-40A48,48 0 0 1 26,-40';
const flip = (s) => `<g transform="scale(-1 1)">${s}</g>`;

/**
 * Draws every icon for a pad: { defs, icons: { name: { art, fill? } }, stick: { left: { ring, cap, down } } }.
 * `fill` is the lit version of a trigger, uncovered from the bottom as it is pulled.
 */
export function drawKeys(pad, t) {
  const u = `k${pad.id}${t.id}${t.hot.slice(1)}`, ref = (n) => `url(#${u}${n})`, line = t.finish === 'line', names = NAMES[pad.id], icons = {}, stick = {};
  const cap = t.id === 'stock' && pad.halves ? '#24262b' : t.cap, ink = line ? '#ffffff' : lum(cap) > 0.6 ? mix(t.ink, '#000000', 0.35) : hi(t.ink, 0.3), ring = lum(cap) > 0.6 ? '#ffffff' : hi(cap, 0.45);
  const grad = (n, c) => `<linearGradient id="${u}${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hi(c, 0.26)}"/><stop offset="0.5" stop-color="${c}"/><stop offset="1" stop-color="${lo(c, 0.24)}"/></linearGradient>`;
  const defs = [grad('cap', cap), grad('hot', t.hot), grad('stick', t.stick), `<filter id="${u}s" x="-40%" y="-40%" width="180%" height="190%"><feGaussianBlur stdDeviation="4"/></filter>`];
  /** A raised key: soft shadow and dark rim, so it reads on bright and dark video alike. */
  const key = (shape, fill = ref('cap'), edge = ring) => (line ? shape('fill="#101216" fill-opacity="0.55" stroke="#ffffff" stroke-width="5"')
    : `<g transform="translate(0 5)" filter="${ref('s')}" opacity="0.55">${shape('fill="#000"')}</g>${shape('fill="none" stroke="#0a0b0d" stroke-opacity="0.75" stroke-width="7" stroke-linejoin="round"')}${shape(`fill="${fill}"`)}<g transform="scale(0.965)">${shape(`fill="none" stroke="${edge}" stroke-opacity="0.45" stroke-width="2.5"`)}</g>`);
  const lit = (shape, c) => (line ? shape(`fill="#ffffff" stroke="#ffffff" stroke-width="5"`) : key(shape, c, '#ffffff')), path = (d) => (a) => `<path d="${d}" ${a}/>`, disc = (r) => (a) => `<circle r="${r}" ${a}/>`;
  const hotInk = line ? '#101216' : on(t.hot);

  const f = pad.face;
  for (const [i, name] of ['face_down', 'face_right', 'face_left', 'face_up'].entries()) {
    if (f) {
      const own = t.native ? f.colours[i] : t.hot; defs.push(grad(`f${i}`, own));
      icons[name] = { art: lit(disc(46), ref(`f${i}`)) + `<g transform="scale(1.45)">${glyph(f.glyphs[i], 30, line ? '#101216' : !t.native ? on(own) : pad.id === 'xbox' ? '#111318' : '#ffffff', 4.6)}</g>` };
    }
  }
  if (pad.halves) for (const h of pad.halves) for (const b of h.buttons) {
    // The Joy-Con a button sits on gives it its colour, so left and right are told apart at a glance.
    const own = !t.native ? t.hot : sideColour(t, h.side), c = line ? '#101216' : on(own); defs.push(grad(`h${h.side}`, own));
    const mark = b.mark === 'arrow' ? `<path transform="rotate(${b.angle})" d="M0,-21L22,15H-22Z" fill="${c}"/>` : b.mark === 'dot' ? `<circle r="15" fill="none" stroke="${c}" stroke-width="5.5"/>` : b.spot === 'minus' ? glyphs.minus(c) : b.spot === 'plus' ? glyphs.plus(c) : b.mark === 'home' ? `<g transform="scale(2.8)">${glyph('home', 16, c, 2.3)}</g>` : `<g transform="scale(1.45)">${glyph(b.mark, 30, c, 4.6)}</g>`;
    icons[b.part] = { art: lit(b.kind === 'square' ? path(box(-38, -38, 38, 38, 12, 12, 12, 12)) : disc(b.kind === 'round' && b.mark !== 'home' ? 46 : 40), ref(`h${h.side}`)) + mark };
  }

  for (const [name, label] of Object.entries(names)) {
    if (!/^(bumper|trigger|sl|sr|back)/.test(name)) continue;
    const trigger = name.startsWith('trigger'), right = /_r$/.test(name) || (name === 'back' && pad.id.endsWith('-r')), plain = /^S/.test(label), d = plain ? PLAIN : trigger ? TRIGGER : SHOULDER;
    const shape = right && !plain ? (a) => flip(path(d)(a)) : path(d), at = `<g transform="translate(0 ${trigger ? 4 : 0})">`;
    if (trigger) icons[name] = { art: key(shape) + at + word(label, ink) + '</g>', fill: lit(shape, ref('hot')) + at + word(label, hotInk) + '</g>' };
    else icons[name] = { art: lit(shape, ref('hot')) + word(label, hotInk) };
  }

  if (pad.dpad) for (const [name, a] of [['dpad_up', 0], ['dpad_right', 90], ['dpad_down', 180], ['dpad_left', 270]]) {
    const q = 16, r = 47, c = 8, cross = `M${-q},${-r + c}Q${-q},${-r} ${-q + c},${-r}H${q - c}Q${q},${-r} ${q},${-r + c}V${-q}H${r - c}Q${r},${-q} ${r},${-q + c}V${q - c}Q${r},${q} ${r - c},${q}H${q}V${r - c}Q${q},${r} ${q - c},${r}H${-q + c}Q${-q},${r} ${-q},${r - c}V${q}H${-r + c}Q${-r},${q} ${-r},${q - c}V${-q + c}Q${-r},${-q} ${-r + c},${-q}H${-q}Z`;
    const arm = `M${-q},${-r + c}Q${-q},${-r} ${-q + c},${-r}H${q - c}Q${q},${-r} ${q},${-r + c}V${-q + 2}L0,-2L${-q},${-q + 2}Z`;
    icons[name] = { art: key(path(cross)) + `<g transform="rotate(${a})"><path d="${arm}" fill="${line ? '#ffffff' : t.hot}"/><path d="M0,${-r + 10}l8,12h-16Z" fill="${hotInk}"/></g>` };
  }

  for (const [name, , , , g] of pad.small || []) if (name !== 'share') {
    const mark = pad.pad ? (name === 'start' ? 'menu' : 'rays') : g || (name === 'start' ? 'menu' : 'view');
    icons[name] = { art: lit(g === 'dot' ? path(box(-38, -38, 38, 38, 12, 12, 12, 12)) : path(box(-46, -28, 46, 28, 28, 28, 28, 28)), ref('hot')) + glyphs[mark](hotInk) };
  }
  if (pad.guide) icons.guide = { art: lit(disc(40), ref('hot')) + (pad.guide.mark === 'home' ? `<g transform="scale(2.8)">${glyph('home', 16, hotInk, 2.3)}</g>` : pad.guide.mark === 'ring' ? `<circle r="20" fill="none" stroke="${hotInk}" stroke-width="6"/><path d="M0,-12V2" stroke="${hotInk}" stroke-width="6" stroke-linecap="round"/>` : `<circle r="17" fill="${hotInk}"/>`) };
  if (pad.pad) icons.touchpad = { art: lit(path(box(-52, -32, 52, 32, 12, 12, 22, 22)), ref('hot')) + `<circle r="7" fill="${hotInk}"/><circle r="15" fill="none" stroke="${hotInk}" stroke-opacity="0.6" stroke-width="4"/>` };

  for (const side of Object.keys(pad.sticks)) {
    const h = pad.halves?.find((q) => q.stick.name === side), own = h && t.native ? sideColour(t, h.side) : null, hot = own || t.hot;
    const top = (c, l) => (line ? `<circle r="30" fill="${c ? '#ffffff' : '#101216'}" stroke="#ffffff" stroke-width="5"/>` : `<circle cy="4" r="31" fill="#000" opacity="0.5" filter="${ref('s')}"/><circle r="31" fill="${c || ref('stick')}"/><circle r="29" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="3"/>`) + word(l, c ? (line ? '#101216' : on(c)) : line ? '#ffffff' : lum(t.stick) > 0.6 ? '#111318' : '#ffffff', l.length > 1 ? 0.9 : 1.15);
    // The lit edge is drawn at the top, then turned to where the stick points.
    stick[side] = { ring: key(disc(48), line ? undefined : lo(t.well, 0.1)), arrow: `<g fill="none" stroke-linecap="round"><path d="${ARC}" stroke="#0a0b0d" stroke-opacity="0.8" stroke-width="17"/><path d="${ARC}" stroke="${line ? '#ffffff' : hot}" stroke-width="11"/></g>`, cap: top(null, names[side] || ''), down: top(hot, names[side === 'left' ? 'l3' : 'r3'] || '') };
  }
  return { defs: `<defs>${[...new Set(defs)].join('')}</defs>`, icons, stick };
}
const s = (c) => `fill="none" stroke="${c}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"`;
const glyphs = {
  minus: (c) => `<path d="M-18,0H18" ${s(c)}/>`, plus: (c) => `<path d="M-18,0H18M0,-18V18" ${s(c)}/>`, menu: (c) => `<path d="M-17,-12H17M-17,0H17M-17,12H17" ${s(c)}/>`,
  view: (c) => `<path d="M-17,-14H7V4H-17ZM-5,4V14H17V-5H7" ${s(c)}/>`, rays: (c) => `<path d="M0,-14V4M-16,-10L-9,7M16,-10L9,7" ${s(c)}/>`, dot: (c) => `<circle r="15" fill="none" stroke="${c}" stroke-width="5.5"/>`,
};

const HOLD = 620, FADE = 260, STEP = 128, DEAD = 0.28;
/** Puts the row of presses into `host`. Returns { set(state) }, called once per frame. */
export function mountKeys(host, pad, t, { align = 'left' } = {}) {
  const d = drawKeys(pad, t); let clip = 0;
  host.innerHTML = `<svg role="img" aria-label="Buttons being pressed">${d.defs}<g></g></svg>`;
  const svg = host.firstChild, row = svg.lastChild, live = new Map(); let last = performance.now();
  function add(name) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), side = name.slice(6), st = name.startsWith('stick_') && d.stick[side], icon = d.icons[name], id = `${host.id || 'keys'}clip${++clip}`;
    g.innerHTML = st ? `${st.ring}<g>${st.arrow}</g><g><g>${st.cap}</g><g style="opacity:0">${st.down}</g></g>` : icon.fill ? `${icon.art}<clipPath id="${id}"><rect x="-60" width="120" height="120"/></clipPath><g clip-path="url(#${id})">${icon.fill}</g>` : icon.art;
    row.append(g); const it = { g, st, icon, side, on: 0, quiet: 0, grow: 0, pop: 0, x: null, held: true, rect: g.querySelector('clipPath rect') }; live.set(name, it); return it;
  }
  return { pad, set(state) {
    const now = performance.now(), dt = Math.min(100, now - last); last = now;
    const held = {}; for (const [n, v] of Object.entries(state.parts)) if (v > 0.06 && d.icons[n]) held[n] = v;
    for (const side of Object.keys(d.stick)) { const x = side === 'left' ? state.lx : state.rx, y = side === 'left' ? state.ly : state.ry, click = state.parts[side === 'left' ? 'l3' : 'r3'] || 0; if (Math.hypot(x, y) > DEAD || click > 0.5) held[`stick_${side}`] = { x, y, click }; }
    for (const [n, v] of Object.entries(held)) {
      const it = live.get(n) || add(n); if (!it.held) it.pop = 1; it.held = true; it.quiet = 0;
      if (it.st) { const m = Math.hypot(v.x, v.y), k = Math.min(1, m); it.at = [v.x * 15, v.y * 15]; it.arrow = m > DEAD ? [Math.atan2(v.x, -v.y) * 180 / Math.PI, k] : null; it.click = v.click; }
      else if (it.rect) it.fill = v;
    }
    let total = 0;
    for (const [n, it] of live) {
      if (!held[n]) { it.held = false; it.quiet += dt; }
      it.on = it.quiet > HOLD ? Math.max(0, it.on - dt / FADE) : Math.min(1, it.on + dt / 70); it.pop = Math.max(0, it.pop - dt / 140);
      if (!it.on && it.quiet > HOLD) { it.g.remove(); live.delete(n); continue; }
      total++;
    }
    // Icons that leave close the gap; new ones always join on the right.
    const h = 140, w = Math.max(h, h * (host.clientWidth || 800) / (host.clientHeight || h)), wide = total * STEP, start = align === 'right' ? w - wide : align === 'center' ? (w - wide) / 2 : 0; svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    let i = 0; for (const it of live.values()) {
      const to = start + (i++ + 0.5) * STEP; it.x = it.x === null ? to : it.x + (to - it.x) * Math.min(1, dt / 70);
      const e = 1 - (1 - it.on) ** 3, k = (it.held || it.quiet < HOLD ? 0.7 + 0.3 * e : 0.92 + 0.08 * e) * (1 - 0.14 * it.pop);
      it.g.setAttribute('transform', `translate(${it.x.toFixed(1)} 68) scale(${k.toFixed(3)})`); it.g.style.opacity = it.on * (it.held ? 1 : 0.82);
      if (it.rect) { const v = it.held ? it.fill : Math.max(0, (it.fill -= dt / 220)); it.rect.setAttribute('y', (46 - 96 * v).toFixed(1)); }
      if (it.st) { const [ring, arrow, top] = [...it.g.children].slice(-3); void ring; arrow.style.opacity = it.arrow ? 1 : 0; if (it.arrow) arrow.setAttribute('transform', `rotate(${it.arrow[0].toFixed(1)})`); top.setAttribute('transform', `translate(${it.at.map((v) => v.toFixed(1))})`); top.lastElementChild.style.opacity = it.click > 0.5 ? 1 : 0; }
    }
  } };
}
