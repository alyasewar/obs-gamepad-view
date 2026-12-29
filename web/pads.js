// Every controller, drawn in code. The web overlay uses these groups directly;
// tools/sheets.mjs writes the same drawing out as sprite sheets for the plugin.
// Units: a 1000 x 700 canvas. Outlines are given as the left half, measured from
// the centre line, and mirrored.

import { JOYCONS } from './joycon.js';

const C = 500;

/** Mirrors a left-half outline [x,y, [c1x,c1y,c2x,c2y,x,y]...] into a closed path. */
function mirror([sx, sy, ...segs]) {
  let d = `M${C + sx},${sy}`, at = [sx, sy];
  const back = [];
  for (const [a, b, c, e, x, y] of segs) {
    d += `C${C + a},${b} ${C + c},${e} ${C + x},${y}`;
    back.unshift(`C${C - c},${e} ${C - a},${b} ${C - at[0]},${at[1]}`);
    at = [x, y];
  }
  return d + back.join('') + 'Z';
}
/** An open shape on the left, and its reflection. */
const flip = (s) => `<g transform="matrix(-1 0 0 1 1000 0)">${s}</g>`;

export const PADS = [
  {
    id: 'xbox', name: 'Xbox Series', stock: 'carbon',
    body: mirror([0, 118, [-60, 118, -96, 112, -140, 106], [-200, 97, -258, 98, -300, 124], [-346, 153, -374, 222, -394, 306], [-414, 392, -432, 476, -432, 548], [-432, 624, -406, 668, -364, 668], [-318, 668, -292, 618, -262, 572], [-236, 532, -206, 512, -160, 509], [-100, 505, -50, 505, 0, 505]]),
    // the glossy bridge that holds the guide button
    plate: mirror([0, 118, [-50, 118, -92, 113, -128, 108], [-120, 150, -96, 196, -58, 208], [-36, 214, -18, 215, 0, 215]]), plateGloss: true,
    trigger: 'M132,170C146,104 182,60 244,52C304,45 344,58 356,92L360,140Z',
    bumper: 'M150,176C160,122 196,92 250,82C306,73 352,80 392,98L384,140L150,200Z',
    sticks: { left: [268, 250], right: [614, 404] }, stickR: 48,
    dpad: { kind: 'dish', x: 386, y: 404, r: 62 },
    face: { x: 734, y: 250, gap: 53, r: 30, glyphs: ['A', 'B', 'X', 'Y'], colours: ['#6cc04a', '#e5484d', '#3b8eea', '#f2b632'] },
    small: [['back', 'round', 434, 252, 'view'], ['start', 'round', 566, 252, 'menu'], ['share', 'pill', 500, 296, 'share']],
    guide: { x: 500, y: 164, r: 31, mark: 'ring' },
  },
  {
    id: 'ps5', name: 'DualSense', stock: 'white',
    body: mirror([0, 102, [-70, 102, -130, 101, -172, 99], [-190, 84, -238, 76, -290, 83], [-342, 91, -370, 132, -388, 204], [-414, 306, -442, 440, -442, 542], [-442, 624, -412, 674, -366, 674], [-324, 674, -306, 640, -288, 590], [-264, 526, -240, 500, -196, 498], [-130, 495, -60, 495, 0, 495]]),
    // the dark centre that runs round the sticks and down the inside of the grips
    plate: mirror([0, 102, [-60, 102, -120, 101, -178, 99], [-176, 170, -166, 240, -156, 288], [-160, 320, -236, 326, -252, 392], [-262, 448, -262, 512, -304, 634], [-290, 700, -120, 700, 0, 700]]),
    trigger: 'M146,140C154,82 186,48 244,41C296,36 326,48 332,76L334,120Z',
    bumper: 'M156,150C164,104 200,74 250,68C292,64 318,72 332,88L330,130L156,176Z',
    pad: { d: 'M336,102C390,105 610,105 664,102C670,102 674,106 673,112C668,176 660,230 650,276C646,293 636,300 620,300C560,302 440,302 380,300C364,300 354,293 350,276C340,230 332,176 327,112C326,106 330,102 336,102Z', box: [318, 94, 364, 216] },
    sticks: { left: [364, 398], right: [636, 398] }, stickR: 50,
    dpad: { kind: 'petals', x: 214, y: 240, r: 62 },
    face: { x: 786, y: 240, gap: 55, r: 29, glyphs: ['cross', 'circle', 'square', 'triangle'], colours: ['#5b8def', '#ef5b6b', '#e07bc4', '#3fbf9b'] },
    small: [['back', 'tall', 298, 154, ''], ['start', 'tall', 702, 154, '']],
    guide: { x: 500, y: 398, r: 24, mark: 'badge' }, mute: [500, 446],
  },
  {
    id: 'ps4', name: 'DualShock 4', stock: 'jet',
    body: mirror([0, 112, [-70, 112, -130, 112, -166, 112], [-180, 98, -206, 91, -246, 90], [-302, 89, -340, 104, -362, 156], [-392, 232, -430, 390, -436, 512], [-441, 612, -416, 664, -372, 666], [-332, 668, -312, 638, -294, 590], [-274, 536, -256, 504, -222, 500], [-160, 494, -70, 494, 0, 494]]),
    plate: null,
    trigger: 'M136,150C148,92 182,55 242,48C296,43 328,55 336,84L338,124Z',
    bumper: 'M146,160C158,112 196,84 248,79C296,75 322,82 336,98L334,138L146,190Z',
    pad: { d: 'M350,112L650,112C657,112 661,116 661,123L655,262C654,277 646,285 632,285L368,285C354,285 346,277 345,262L339,123C339,116 343,112 350,112Z', box: [330, 104, 340, 190] },
    sticks: { left: [372, 404], right: [628, 404] }, stickR: 50,
    dpad: { kind: 'petals', x: 210, y: 252, r: 60 },
    face: { x: 790, y: 252, gap: 54, r: 28, glyphs: ['cross', 'circle', 'square', 'triangle'], colours: ['#7ea6f4', '#f0616d', '#e48acb', '#46c7a4'] },
    small: [['back', 'tall', 312, 168, ''], ['start', 'tall', 688, 168, '']],
    guide: { x: 500, y: 410, r: 22, mark: 'badge' }, speaker: [500, 330],
  },
  {
    id: 'switch', name: 'Switch Pro', stock: 'smoke',
    body: mirror([0, 108, [-90, 108, -150, 98, -214, 98], [-292, 98, -346, 132, -376, 216], [-404, 296, -434, 424, -432, 526], [-430, 606, -402, 652, -356, 652], [-310, 652, -286, 606, -256, 562], [-230, 524, -200, 509, -150, 507], [-100, 505, -50, 505, 0, 505]]),
    plate: null,
    trigger: 'M142,164C158,102 194,62 254,54C312,47 350,60 360,92L362,130Z',
    bumper: 'M152,172C168,120 208,90 262,84C318,78 356,86 386,104L384,140L152,200Z',
    sticks: { left: [270, 256], right: [614, 396] }, stickR: 49,
    dpad: { kind: 'cross', x: 386, y: 396, r: 60 },
    face: { x: 734, y: 256, gap: 54, r: 31, glyphs: ['B', 'A', 'Y', 'X'], colours: ['#e60012', '#e60012', '#e60012', '#e60012'] },
    small: [['back', 'round', 392, 172, 'minus'], ['start', 'round', 608, 172, 'plus'], ['capture', 'square', 432, 250, 'dot']],
    guide: { x: 568, y: 250, r: 18, mark: 'home' },
  },
  {
    id: 'retro', name: 'Retro pad', stock: 'putty',
    body: mirror([0, 190, [-90, 190, -160, 176, -230, 176], [-352, 176, -438, 252, -438, 356], [-438, 460, -352, 536, -232, 536], [-160, 536, -90, 512, 0, 512]]),
    plate: null,
    trigger: null,
    bumper: 'M150,236C176,176 232,146 300,144C352,143 386,152 412,170L408,220L150,270Z',
    sticks: {}, stickR: 0,
    dpad: { kind: 'cross', x: 262, y: 356, r: 76 },
    face: { x: 738, y: 356, gap: 64, r: 35, glyphs: ['B', 'A', 'Y', 'X'], colours: ['#f2b632', '#e5484d', '#3aa66f', '#3b6fd4'], tinted: true },
    small: [['back', 'slant', 452, 372, ''], ['start', 'slant', 540, 372, '']],
    guide: null,
  },
];
PADS.splice(4, 0, ...JOYCONS);

// `finish` is how the shell is made: solid plastic, see-through plastic, or lines only.
export const THEMES = [
  { id: 'stock', name: 'Original', finish: 'solid' },
  { id: 'snow', name: 'Snow', finish: 'solid', shell: '#e9eaec', plate: '#d5d7db', cap: '#f7f7f8', stick: '#c3c6cc', well: '#a9adb5', ink: '#5a5f69', hot: '#111418' },
  { id: 'cherry', name: 'Cherry', finish: 'solid', shell: '#b3142b', plate: '#1a1214', cap: '#241a1c', stick: '#241a1c', well: '#4f0612', ink: '#ffd9dc', hot: '#ffffff' },
  { id: 'cobalt', name: 'Cobalt', finish: 'solid', shell: '#2746c4', plate: '#121a3d', cap: '#e8ecfb', stick: '#16204d', well: '#101a52', ink: '#2746c4', hot: '#ffd84a' },
  { id: 'rose', name: 'Rose', finish: 'solid', shell: '#f0b6c4', plate: '#fbeef1', cap: '#fff7f8', stick: '#d98fa2', well: '#c97b90', ink: '#a4506a', hot: '#d81e5b' },
  { id: 'grape', name: 'Clear grape', finish: 'clear', shell: '#7a4fd0', plate: '#4a2b94', cap: '#2a2338', stick: '#2a2338', well: '#1c1433', ink: '#efe8ff', hot: '#ffe45c' },
  { id: 'ice', name: 'Clear ice', finish: 'clear', shell: '#b9d3de', plate: '#7f9dab', cap: '#f4f8fa', stick: '#39464d', well: '#26343b', ink: '#33454e', hot: '#ff5a36' },
  { id: 'line', name: 'Line', finish: 'line', shell: '#ffffff', plate: '#ffffff', cap: '#ffffff', stick: '#ffffff', well: '#ffffff', ink: '#ffffff', hot: '#ffffff' },
];
// What each controller looks like out of the box.
const STOCK = {
  carbon: { shell: '#26282b', plate: '#111214', cap: '#17181a', stick: '#1b1c1f', well: '#0b0b0d', ink: '#e8eaed', native: true },
  white: { shell: '#e6e8ec', plate: '#17181c', cap: '#f4f5f7', stick: '#1d1e23', well: '#0c0d10', ink: '#8b9099', hot: '#3f7bff', native: true },
  jet: { shell: '#222429', plate: '#17181c', cap: '#15161a', stick: '#191a1e', well: '#0a0a0c', ink: '#c9ced8', hot: '#4c8dff', native: true, inkFace: true },
  smoke: { shell: '#3a3c40', plate: '#2c2e31', cap: '#1d1e21', stick: '#222326', well: '#111214', ink: '#e4e6e9', hot: '#e60012', native: true },
  neon2: { shell: '#2b2d32', accents: { L: '#4cc0ec', R: '#ff6d5a' }, plate: '#202226', cap: '#4b4f57', stick: '#33363c', well: '#101114', ink: '#d5d9df', hot: '#ffffff', native: true },
  neon: { shell: '#0fa7dc', shellR: '#ff4b3e', plate: '#202226', cap: '#1d1f23', stick: '#24262b', well: '#101114', ink: '#c6cad1', hot: '#ffffff', native: true },
  putty: { shell: '#cfcbc4', plate: '#b7b2aa', cap: '#3b3a3d', stick: '#3b3a3d', well: '#99948c', ink: '#ffffff', hot: '#4a56b8', native: true },
};
export function themeFor(pad, id, accent) {
  const t = THEMES.find((x) => x.id === id) || THEMES[0];
  const out = t.id === 'stock' ? { ...t, hot: '#ffffff', ...STOCK[pad.stock] } : { ...t };
  if (accent) { out.hot = accent; out.native = false; }
  return out;
}

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const lum = (h) => { const [r, g, b] = rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
export const on = (h) => (lum(h) > 0.55 ? '#111318' : '#ffffff');
export const hi = (h, t = 0.25) => mix(h, '#ffffff', t), lo = (h, t = 0.35) => mix(h, '#000000', t);

/** The colour that tells a Joy-Con's side: its body, or on a Joy-Con 2 the ring and rail. */
export const sideColour = (t, side) => t.accents?.[side] || (side === 'R' && t.shellR) || t.shell;
const LETTERS = { // drawn, so no font is needed in OBS
  A: 'M-10,12L0,-12L10,12M-6.4,4H6.4', B: 'M-7,-12V12H2C12,12 12,0 2,0H-7M2,0C10,0 10,-12 1,-12H-7',
  X: 'M-9,-12L9,12M9,-12L-9,12', Y: 'M-9,-12L0,1L9,-12M0,1V12',
  C: 'M8,-8C4,-13 -9,-13 -9,0C-9,13 4,13 8,8',
};
export function glyph(g, r, col, w = 4) {
  const s = `fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`, k = r / 30;
  if (LETTERS[g]) return `<path transform="scale(${k})" d="${LETTERS[g]}" ${s}/>`;
  const q = r * 0.42;
  return {
    cross: `<path d="M${-q},${-q}L${q},${q}M${q},${-q}L${-q},${q}" ${s}/>`,
    circle: `<circle r="${q * 1.15}" ${s}/>`,
    square: `<rect x="${-q}" y="${-q}" width="${q * 2}" height="${q * 2}" ${s}/>`,
    triangle: `<path d="M0,${-q * 1.2}L${q * 1.16},${q * 0.8}H${-q * 1.16}Z" ${s}/>`,
    view: `<path d="M-6,-5H3V3H-6ZM-2,3V6H7V-2H3" ${s}/>`,
    menu: `<path d="M-6,-5H6M-6,0H6M-6,5H6" ${s}/>`,
    share: `<path d="M-5,1V4H5V1M0,2V-5M-3,-2.5L0,-5.5L3,-2.5" ${s}/>`,
    minus: `<path d="M-6,0H6" ${s}/>`, plus: `<path d="M-6,0H6M0,-6V6" ${s}/>`,
    dot: `<circle r="4" ${s}/>`, home: `<path d="M-7,0L0,-7L7,0M-5,-1V6H5V-1" ${s}/>`, '': '',
  }[g];
}

let serial = 0;
/**
 * Draws a pad. Returns svg strings:
 *   defs, base (everything at rest except the stick caps),
 *   parts { name: { down, box } } the pressed picture of each input, on canvas coordinates,
 *   sticks { left: { at, up, down, box } } caps drawn around 0,0.
 */
export function drawPad(pad, t) {
  const u = `p${++serial}`, id = (n) => `${u}${n}`, ref = (n) => `url(#${id(n)})`;
  const line = t.finish === 'line', clear = t.finish === 'clear';
  const defs = [], parts = {}, base = [];
  const grad = (n, stops, a = 'x1="0" y1="0" x2="0" y2="1"') => defs.push(`<linearGradient id="${id(n)}" ${a}>${stops.map(([o, c, p = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${p}"/>`).join('')}</linearGradient>`);
  const rad = (n, stops, a = '') => defs.push(`<radialGradient id="${id(n)}" ${a}>${stops.map(([o, c, p = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${p}"/>`).join('')}</radialGradient>`);

  grad('shell', [[0, hi(t.shell, lum(t.shell) > 0.6 ? 0.6 : 0.16)], [0.3, t.shell], [1, lo(t.shell, lum(t.shell) > 0.6 ? 0.2 : 0.38)]]);
  if (t.shellR) grad('shellR', [[0, hi(t.shellR, 0.16)], [0.3, t.shellR], [1, lo(t.shellR, 0.38)]]);
  grad('plate', [[0, hi(t.plate, 0.12)], [0.5, t.plate], [1, lo(t.plate, 0.3)]]);
  grad('gloss', [[0, '#ffffff', 0.34], [0.5, '#ffffff', 0.05], [1, '#ffffff', 0]]);
  grad('edge', [[0, '#ffffff', lum(t.shell) > 0.6 ? 0.95 : 0.42], [0.35, '#ffffff', 0.08], [0.65, '#000000', 0.08], [1, '#000000', 0.5]]);
  grad('trig', [[0, hi(clear ? t.shell : mix(t.shell, t.plate, 0.35), 0.2)], [1, lo(clear ? t.shell : mix(t.shell, t.plate, 0.35), 0.4)]]);
  grad('bump', [[0, hi(clear ? t.shell : t.shell, 0.22)], [0.5, t.shell], [1, lo(t.shell, 0.4)]]);
  grad('rim', [[0, '#000000', 0.55], [0.55, '#000000', 0.12], [1, '#ffffff', 0.3]]);
  grad('cap', [[0, hi(t.cap, 0.22)], [0.45, t.cap], [1, lo(t.cap, 0.28)]]);
  grad('hot', [[0, hi(t.hot, 0.35)], [1, lo(t.hot, 0.08)]]);
  rad('grip', [0, 0.25, 0.5, 0.75, 1].map((o) => [o, '#ffffff', (lum(t.shell) > 0.6 ? 0.45 : 0.15) * (1 - o) ** 2]));
  rad('well', [[0, lo(t.well, 0.4)], [0.72, t.well], [1, hi(t.well, 0.1)]]);
  rad('dish', [[0, hi(t.stick, 0.1)], [0.6, t.stick], [1, lo(t.stick, 0.45)]], 'cx="0.5" cy="0.62" r="0.6"');
  grad('ring', [[0, hi(t.stick, 0.34)], [0.5, t.stick], [1, lo(t.stick, 0.5)]]);
  defs.push(`<clipPath id="${id('in')}"><path d="${pad.body}"/></clipPath>`);
  defs.push(`<filter id="${id('b3')}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>`);
  defs.push(`<filter id="${id('b8')}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8"/></filter>`);
  defs.push(`<pattern id="${id('dots')}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3.5" cy="3.5" r="1.25" fill="#000" opacity="${lum(t.shell) > 0.6 ? 0.13 : 0.4}"/><circle cx="3.5" cy="4.5" r="1" fill="#fff" opacity="${lum(t.shell) > 0.6 ? 0.5 : 0.07}"/></pattern>`);

  const L = `fill="#ffffff" fill-opacity="0.06" stroke="${t.ink}" stroke-width="4" stroke-linejoin="round"`;
  // ---- shoulders: behind the shell, so the shell hides their lower edge
  const cut = (n, extra) => defs.push(`<mask id="${id(n)}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="700"><rect width="1000" height="700" fill="#fff"/><path d="${pad.body}" fill="#000"${line ? ' stroke="#000" stroke-width="4"' : ''}/>${extra}</mask>`);
  const both = (d) => `<path d="${d}" fill="#000"/>`;
  cut('cutB', ''); cut('cutT', pad.halves ? pad.halves.map((h) => both(h.edges[1][2])).join('') : both(pad.bumper) + flip(both(pad.bumper)));
  for (const h of pad.halves || []) {
    const own = (h.side === 'R' && t.shellR) || t.shell, dark = mix(own, '#101114', clear ? 0.35 : 0.82);
    grad(`edge${h.side}`, [[0, hi(dark, 0.2)], [1, lo(dark, 0.35)]]);
    base.push(line ? `<path d="${h.rail}" ${L}/>` : `<path d="${h.rail}" fill="${t.accents?.[h.side] || (pad.two ? hi(own, 0.25) : '#2b2d31')}"/><path d="${h.rail}" fill="none" stroke="#fff" stroke-opacity="0.25" stroke-width="1.5"/>`);
    for (const [kind, name, d] of h.edges) {
      const m = kind === 'trigger' ? 'cutT' : 'cutB', n = d.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2), x = Math.min(...xs) - 12, y = Math.min(...ys) - 12;
      base.push(`<g mask="${ref(m)}">${line ? `<path d="${d}" ${L}/>` : `<path d="${d}" fill="${ref(`edge${h.side}`)}"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity="0.24" stroke-width="2"/>`}</g>`);
      parts[name] = { down: `<g mask="${ref(m)}"><path d="${d}" fill="${ref('hot')}" stroke="${t.hot}" stroke-width="3"/></g>`, box: [x, y, Math.max(...xs) - x + 12, Math.max(...ys) - y + 12] };
    }
  }
  if (!pad.halves) for (const [kind, d, g, m] of [['trigger', pad.trigger, 'trig', 'cutT'], ['bumper', pad.bumper, 'bump', 'cutB']]) {
    if (!d) continue;
    const rest = line ? `<path d="${d}" ${L}/>` : `<path d="${d}" fill="${ref(g)}" ${clear ? 'fill-opacity="0.72"' : ''}/><path d="${d}" fill="none" stroke="#fff" stroke-opacity="0.28" stroke-width="2.5"/><path d="${d}" fill="none" stroke="#000" stroke-opacity="0.35" stroke-width="1"/>`;
    const lit = `<path d="${d}" fill="${ref('hot')}"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="2.5"/>`;
    base.push(`<g mask="${ref(m)}">${rest}${flip(rest)}</g>`);
    const n = d.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2);
    const x = Math.min(...xs) - 6, y = Math.min(...ys) - 10, w = Math.max(...xs) - x + 6, h = Math.max(...ys) - y + 6;
    parts[`${kind}_l`] = { down: `<g mask="${ref(m)}">${lit}</g>`, box: [x, y, w, h] };
    parts[`${kind}_r`] = { down: `<g mask="${ref(m)}">${flip(lit)}</g>`, box: [1000 - x - w, y, w, h] };
  }

  const S = pad.stickR;
  // ---- shell
  if (line) base.push(`<path d="${pad.body}" ${L}/>`);
  else {
    const inner = [];
    if (pad.halves) for (const h of pad.halves) {
      const own = (h.side === 'R' && t.shellR) || t.shell, fill = ref(h.side === 'R' && t.shellR ? 'shellR' : 'shell');
      if (clear) inner.push(`<path d="${h.body}" fill="${lo(own, 0.45)}" fill-opacity="0.6"/><path d="${h.board}" fill="${mix(own, '#0c2a22', 0.82)}" opacity="0.8"/><path d="${h.cell}" fill="#8f949c" stroke="#fff" stroke-opacity="0.4" stroke-width="2" opacity="0.7"/><path d="${h.body}" fill="${fill}" fill-opacity="0.42"/>`);
      else inner.push(`<path d="${h.body}" fill="${fill}"/>`);
      if (t.shellR) inner.push(`<path d="${h.body}" fill="none" stroke="#fff" stroke-opacity="0.25" stroke-width="7" filter="${ref('b3')}"/>`);
    }
    else if (clear) {
      const board = mix(t.shell, '#0c2a22', 0.82), trace = mix(t.shell, '#ffffff', 0.35), brass = '#d9b36a';
      inner.push(`<path d="${pad.body}" fill="${lo(t.shell, 0.45)}" fill-opacity="0.55"/>`);
      const side = `<path d="M150,190H${C}V470H340L300,520H214L150,430Z" fill="${board}" opacity="0.8"/>
        <g fill="none" stroke="${trace}" stroke-width="2.5" opacity="0.5"><path d="M168,330H250L300,380V470"/><path d="M168,344H244L288,388V480"/><path d="M168,358H238L276,396V490"/><path d="M330,210V300L372,342H${C}"/><path d="M342,210V294L380,328H${C}"/><path d="M440,200V270L470,300V460"/></g>
        <g fill="${brass}" opacity="0.75">${[[172, 210], [326, 456], [470, 210], [206, 492]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/><circle cx="${x}" cy="${y}" r="3.5" fill="#000" fill-opacity="0.5"/>`).join('')}</g>
        <g fill="#15161a" opacity="0.8"><rect x="428" y="${pad.pad ? 316 : 440}" width="42" height="34" rx="3"/><rect x="300" y="428" width="30" height="16" rx="2"/></g>
        <g transform="translate(140 556)"><circle r="46" fill="#8f949c" opacity="0.75"/><circle r="46" fill="none" stroke="#fff" stroke-opacity="0.4" stroke-width="3"/><path d="M0,0L-34,30A46,46 0 0 0 34,30Z" fill="#5d626b" opacity="0.9"/><circle r="8" fill="#d5d9df"/></g>`;
      inner.push(side, flip(side), `<path d="${pad.body}" fill="${ref('shell')}" fill-opacity="0.42"/>`);
    } else inner.push(`<path d="${pad.body}" fill="${ref('shell')}"/>`);
    if (pad.plate) inner.push(`<path d="${pad.plate}" fill="${ref('plate')}" ${clear ? 'fill-opacity="0.5"' : ''}/><path d="${pad.plate}" fill="none" stroke="#000" stroke-opacity="0.4" stroke-width="2.5"/>${pad.plateGloss ? `<path d="${pad.plate}" fill="${ref('gloss')}" opacity="0.6"/>` : ''}`);
    // light on the shoulders and grips, texture where hands go
    const lightL = pad.halves ? '' : `<ellipse cx="196" cy="206" rx="190" ry="120" fill="${ref('grip')}"/>${S ? `<ellipse cx="128" cy="500" rx="86" ry="210" transform="rotate(10 128 500)" fill="${ref('grip')}"/>` : ''}`;
    inner.push(lightL, flip(lightL));
    if (!clear && pad.sticks.left && !pad.halves) { const g = `<path d="M40,360C130,400 170,470 214,690H40Z" fill="${ref('dots')}"/>`; inner.push(g, flip(g)); }
    inner.push(`<path d="${pad.body}" fill="none" stroke="${ref('edge')}" stroke-width="16" filter="${ref('b3')}"/>`);
    base.push(`<g clip-path="${ref('in')}">${inner.join('')}</g><path d="${pad.body}" fill="none" stroke="#000" stroke-opacity="${lum(t.shell) > 0.6 ? 0.28 : 0.6}" stroke-width="1.6"/>`);
  }

  // ---- touchpad, lights and speaker
  if (pad.pad) {
    const { d, box } = pad.pad, face = pad.id === 'ps5' ? t.shell : t.plate;
    grad('tp', [[0, hi(face, lum(face) > 0.6 ? 0.55 : 0.16)], [1, lo(face, lum(face) > 0.6 ? 0.07 : 0.15)]]);
    if (line) base.push(`<path d="${d}" ${L}/>`);
    else base.push(`${pad.id === 'ps5' ? `<path d="${d}" fill="none" stroke="${t.native ? '#3f7bff' : t.hot}" stroke-width="7" opacity="0.85"/>` : `<rect x="440" y="104" width="120" height="7" rx="3" fill="${t.native ? '#4c8dff' : t.hot}"/>`}<path d="${d}" fill="${ref('tp')}" ${clear ? 'fill-opacity="0.75"' : ''}/><path d="${d}" fill="none" stroke="#fff" stroke-opacity="${lum(face) > 0.6 ? 0.9 : 0.16}" stroke-width="2"/>`);
    parts.touchpad = { down: `<path d="${d}" fill="${ref('hot')}"/>`, box };
  }
  if (pad.speaker) base.push([...Array(5)].map((_, i) => `<circle cx="${pad.speaker[0] - 28 + i * 14}" cy="${pad.speaker[1]}" r="3.4" fill="${line ? t.ink : '#000'}" fill-opacity="0.7"/>`).join(''));
  if (pad.mute) base.push(line ? `<rect x="${pad.mute[0] - 18}" y="${pad.mute[1] - 4}" width="36" height="8" rx="4" ${L}/>` : `<rect x="${pad.mute[0] - 18}" y="${pad.mute[1] - 4}" width="36" height="8" rx="4" fill="${hi(t.plate, 0.18)}"/>`);

  const place = (x, y, s) => `<g transform="translate(${x} ${y})">${s}</g>`;
  const glow = (shape, col) => `<g filter="${ref('b8')}" opacity="0.75">${shape(`fill="${col}"`)}</g>`;
  /** One button: shape(attrs) draws its outline around 0,0. Same shape for the hole, the cap and the lit state. */
  function button(name, x, y, r, outline, sign, col, tint, faceInk, angle = 0) {
    const turned = (f) => (angle ? (v) => `<g transform="rotate(${angle})">${f(v)}</g>` : f), shape = turned(outline), mark = turned(sign);
    const hot = col || t.hot, capFill = tint ? id(`c${name}`) : id('cap');
    if (tint) grad(`c${name}`, [[0, hi(tint, 0.3)], [0.5, tint], [1, lo(tint, 0.25)]]);
    const ink = tint ? '#ffffff' : faceInk || t.ink;
    base.push(place(x, y, line ? shape(L) + mark(ink)
      : `<g transform="scale(${1 + 5 / r})">${shape(`fill="${ref('rim')}"`)}</g>${shape(`fill="url(#${capFill})"`)}${shape(`fill="none" stroke="#fff" stroke-opacity="${lum(tint || t.cap) > 0.6 ? 0.85 : 0.2}" stroke-width="1.5"`)}${mark(ink)}`));
    if (name === 'share') return;
    const litInk = line ? '#101216' : on(hot);
    parts[name] = { down: place(x, y, `${line ? '' : glow(shape, hot)}<g transform="scale(0.97)">${shape(`fill="${hot}"`)}${line ? '' : shape(`fill="${ref('gloss')}"`)}${mark(litInk)}</g>`), box: [x - r - 26, y - r - 26, r * 2 + 52, r * 2 + 52] };
  }

  // ---- Joy-Con buttons
  for (const h of pad.halves || []) for (const { part, x, y, r, kind, mark, angle } of h.buttons) {
    const k = r / 15, q = r / 16, bar = (a) => `<rect x="${-15 * k}" y="${-4.5 * k}" width="${30 * k}" height="${9 * k}" rx="${2 * k}" ${a}/>`;
    const plus = (a) => `<path d="M${-4.5 * q},${-15 * q}H${4.5 * q}V${-4.5 * q}H${15 * q}V${4.5 * q}H${4.5 * q}V${15 * q}H${-4.5 * q}V${4.5 * q}H${-15 * q}V${-4.5 * q}H${-4.5 * q}Z" ${a}/>`;
    const outline = { round: (a) => `<circle r="${r}" ${a}/>`, square: (a) => `<rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${r * 0.3}" ${a}/>`, bar, plus }[kind];
    const sign = mark === 'arrow' ? (c) => `<path d="M0,${-r * 0.42}L${r * 0.42},${r * 0.28}H${-r * 0.42}Z" fill="${c}"/>` : mark === 'dot' ? (c) => `<circle r="${r * 0.5}" fill="none" stroke="${c}" stroke-width="${r * 0.16}"/>` : mark === 'home' ? (c) => `<g transform="scale(${r / 13})">${glyph('home', 16, c, 2)}</g>` : (c) => glyph(mark, r, c, 4.4);
    button(part, x, y, r, outline, sign, null, null, null, angle);
  }

  // ---- face buttons
  if (pad.face) {
  const f = pad.face, spots = [['face_down', 0, 1], ['face_right', 1, 0], ['face_left', -1, 0], ['face_up', 0, -1]];
  spots.forEach(([name, dx, dy], i) => {
    const own = f.colours[i], g = f.glyphs[i];
    button(name, f.x + dx * f.gap, f.y + dy * f.gap, f.r, (a) => `<circle r="${f.r}" ${a}/>`, (c) => glyph(g, f.r, c, 4.4),
      t.native ? own : null, t.native && f.tinted ? own : null, t.native && !f.tinted && pad.id !== 'ps5' && pad.id !== 'switch' ? own : null);
  });

  // ---- direction pad
  const dp = pad.dpad, R = dp.r, dirs = [['dpad_up', 0], ['dpad_right', 90], ['dpad_down', 180], ['dpad_left', 270]];
  if (dp.kind === 'petals') {
    const q = R * 0.36, petal = (a) => `<path d="M${-q},${-R + 7}Q${-q},${-R} ${-q + 7},${-R}H${q - 7}Q${q},${-R} ${q},${-R + 7}V${-R * 0.42}L4,${-R * 0.13}Q0,${-R * 0.08} -4,${-R * 0.13}L${-q},${-R * 0.42}Z" ${a}/>`;
    const arrow = (c) => `<path d="M0,${-R * 0.82}l6,9h-12Z" fill="${c}"/>`;
    for (const [name, a] of dirs) {
      const turn = (s) => place(dp.x, dp.y, `<g transform="rotate(${a})">${s}</g>`), rot = a * Math.PI / 180, mx = dp.x + Math.sin(rot) * R * 0.58, my = dp.y - Math.cos(rot) * R * 0.58;
      base.push(turn(line ? petal(L) + arrow(t.ink) : `<g transform="translate(0 0)">${petal(`fill="${ref('rim')}" stroke="${lo(t.shell, 0.5)}" stroke-opacity="0.5" stroke-width="6"`)}</g>${petal(`fill="${ref('cap')}"`)}${petal(`fill="none" stroke="#fff" stroke-opacity="${lum(t.cap) > 0.6 ? 0.85 : 0.2}" stroke-width="1.5"`)}${arrow(t.ink)}`));
      parts[name] = { down: turn(`${line ? '' : glow(petal, t.hot)}${petal(`fill="${t.hot}"`)}${arrow(line ? '#101216' : on(t.hot))}`), box: [mx - R * 0.42 - 26, my - R * 0.42 - 26, R * 0.84 + 52, R * 0.84 + 52] };
    }
  } else {
    const k = dp.kind === 'dish' ? 0.76 : 1, r = R * k, q = r * 0.34, c = 5;
    const cross = `M${-q},${-r + c}Q${-q},${-r} ${-q + c},${-r}H${q - c}Q${q},${-r} ${q},${-r + c}V${-q}H${r - c}Q${r},${-q} ${r},${-q + c}V${q - c}Q${r},${q} ${r - c},${q}H${q}V${r - c}Q${q},${r} ${q - c},${r}H${-q + c}Q${-q},${r} ${-q},${r - c}V${q}H${-r + c}Q${-r},${q} ${-r},${q - c}V${-q + c}Q${-r},${-q} ${-r + c},${-q}H${-q}Z`;
    const arrow = (a, col) => `<path transform="rotate(${a})" d="M0,${-r * 0.8}l7,10h-14Z" fill="${col}"/>`;
    const s = [];
    if (dp.kind === 'dish') s.push(line ? `<circle r="${R}" ${L}/>` : `<circle r="${R + 5}" fill="${ref('rim')}"/><circle r="${R}" fill="${ref('cap')}"/><circle r="${R - 3}" fill="${ref('dish')}"/><circle r="${R}" fill="none" stroke="#fff" stroke-opacity="0.18" stroke-width="1.5"/>`);
    else if (!line) s.push(`<path d="${cross}" transform="scale(${1 + 6 / r})" fill="${ref('rim')}"/>`);
    s.push(line ? `<path d="${cross}" ${L}/>` : `<path d="${cross}" fill="${ref('cap')}"/><path d="${cross}" fill="none" stroke="#fff" stroke-opacity="${lum(t.cap) > 0.6 ? 0.85 : 0.24}" stroke-width="1.5"/><circle r="${q * 0.72}" fill="#000" fill-opacity="0.16"/>`);
    if (dp.kind !== 'dish') s.push(dirs.map(([, a]) => arrow(a, line ? t.ink : mix(t.cap, t.ink, 0.45))).join(''));
    base.push(place(dp.x, dp.y, s.join('')));
    const arm = (a) => `<path d="M${-q},${-r + c}Q${-q},${-r} ${-q + c},${-r}H${q - c}Q${q},${-r} ${q},${-r + c}V${-q}L0,-2L${-q},${-q}Z" ${a}/>`;
    for (const [name, a] of dirs) {
      const rot = a * Math.PI / 180, mx = dp.x + Math.sin(rot) * r * 0.55, my = dp.y - Math.cos(rot) * r * 0.55;
      parts[name] = { down: place(dp.x, dp.y, `<g transform="rotate(${a})">${line ? '' : glow(arm, t.hot)}${arm(`fill="${t.hot}"`)}</g>${arrow(a, line ? '#101216' : on(t.hot))}`), box: [mx - r * 0.5 - 24, my - r * 0.5 - 24, r + 48, r + 48] };
    }
  }

  // ---- small buttons
  const small = {
    round: [16, (a) => `<circle r="16" ${a}/>`], pill: [16, (a) => `<rect x="-16" y="-9" width="32" height="18" rx="9" ${a}/>`],
    tall: [18, (a) => `<rect x="-8" y="-18" width="16" height="36" rx="8" ${a}/>`], square: [13, (a) => `<rect x="-13" y="-13" width="26" height="26" rx="5" ${a}/>`],
    slant: [30, (a) => `<rect x="-30" y="-10" width="60" height="20" rx="10" transform="rotate(-28)" ${a}/>`],
  };
  for (const [name, kind, x, y, g] of pad.small) {
    const [r, shape] = small[kind];
    button(name, x, y, r, shape, (c) => glyph(g, 16, c, 2.4), null, null, null);
  }
  if (pad.guide) {
    const g = pad.guide, r = g.r;
    const mark = (c) => ({
      ring: `<circle r="${r * 0.52}" fill="none" stroke="${c}" stroke-width="4"/><path d="M0,${-r * 0.3}V${r * 0.02}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`,
      badge: `<circle r="${r * 0.42}" fill="${c}" fill-opacity="0.9"/>`, home: glyph('home', r, c, 2.8),
    })[g.mark];
    button('guide', g.x, g.y, r, (a) => `<circle r="${r}" ${a}/>`, mark, null, null, null);
  }

  }

  // ---- sticks: the wells belong to the base, the caps move
  const sticks = {};
  if (S) {
    const cap = (lit) => {
      if (line) return `<circle r="${S}" fill="${lit ? t.hot : '#ffffff'}" fill-opacity="${lit ? 1 : 0.1}" stroke="${t.ink}" stroke-width="4"/><circle r="${S * 0.66}" fill="none" stroke="${lit ? '#101216' : t.ink}" stroke-width="3"/>`;
      const teeth = 2 * Math.PI * (S - 4) / 72;
      return `<ellipse cy="9" rx="${S + 2}" ry="${S + 2}" fill="#000" fill-opacity="0.55" filter="${ref('b8')}"/>
        <circle r="${S}" fill="${lit ? t.hot : ref('ring')}"/><circle r="${S - 4}" fill="none" stroke="#000" stroke-opacity="0.42" stroke-width="8" stroke-dasharray="${teeth / 2} ${teeth / 2}"/>
        <circle r="${S - 0.8}" fill="none" stroke="#fff" stroke-opacity="0.22" stroke-width="1.6"/>
        <circle r="${S * 0.8}" fill="${lit ? ref('hot') : ref('ring')}"/><circle r="${S * 0.68}" fill="${lit ? t.hot : ref('dish')}"/><circle r="${S * 0.68}" fill="none" stroke="#000" stroke-opacity="0.35" stroke-width="2"/>
        <path d="M${-S * 0.5},${S * 0.36}A${S * 0.62},${S * 0.62} 0 0 0 ${S * 0.5},${S * 0.36}" fill="none" stroke="#fff" stroke-opacity="0.22" stroke-width="2.5" stroke-linecap="round"/>`;
    };
    for (const side of ['left', 'right']) {
      if (!pad.sticks[side]) continue;
      const [x, y] = pad.sticks[side], W = S + (pad.halves ? S * 0.26 : 19);
      base.push(place(x, y, line ? `<circle r="${W}" ${L}/>` : `<circle r="${W + 5}" fill="${ref('rim')}"/><circle r="${W}" fill="${ref('well')}"/><circle r="${W}" fill="none" stroke="#000" stroke-opacity="0.5" stroke-width="3"/>${t.accents ? `<circle r="${W + 1}" fill="none" stroke="${t.accents[pad.halves.find((h) => h.stick.name === side).side]}" stroke-width="${S * 0.13}"/>` : ''}`));
      sticks[side] = { at: [x, y], up: cap(false), down: cap(true), box: [-S - 28, -S - 28, S * 2 + 56, S * 2 + 60] };
    }
  }
  return { defs: `<defs>${defs.join('')}</defs>`, base: base.join(''), parts, sticks, travel: pad.halves ? S * 0.32 : 20 };
}
