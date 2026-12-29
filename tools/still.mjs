// Writes one still picture of a pad: node tools/still.mjs <pad> <theme> <out.svg> [part,part] [accent]
import { writeFileSync } from 'node:fs';
import { PADS, drawPad, themeFor } from '../web/pads.js';
const [id, theme, out, press = '', accent] = process.argv.slice(2), pad = PADS.find((p) => p.id === id), d = drawPad(pad, themeFor(pad, theme, accent));
const on = new Set(press.split(',')), move = { left: [on.has('lx') ? -0.7 : 0, on.has('lx') ? -0.5 : 0], right: [on.has('rx') ? 0.6 : 0, on.has('rx') ? 0.6 : 0] };
const sticks = Object.entries(d.sticks).map(([k, s]) => `<g transform="translate(${s.at[0] + move[k][0] * d.travel} ${s.at[1] + move[k][1] * d.travel})">${on.has(k) ? s.down : s.up}</g>`).join('');
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700" viewBox="0 0 1000 700">${d.defs}${d.base}${Object.entries(d.parts).filter(([k]) => on.has(k)).map(([, p]) => p.down).join('')}${sticks}</svg>`);
