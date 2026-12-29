// Writes the plugin's data tree: for every pad and finish a base.svg and an overlay.svg,
// plus the layout.json that says where each input sits. build-assets.py turns the svgs into pngs.
import { mkdirSync, writeFileSync } from 'node:fs';
import { TILE, drawKeys } from '../web/keys.js';
import { PADS as ALL, THEMES, drawPad, themeFor, mix } from '../web/pads.js';

const out = process.argv[2]; if (!out) throw new Error('usage: node tools/sheets.mjs <out>');
// Joy-Con 2 reaches the page through the Joy-Con Link app, which the plugin does not use yet.
const PADS = ALL.filter((p) => !p.two);
const W = 1000, H = 700, put = (path, text) => { mkdirSync(`${out}/${path.replace(/\/[^/]*$/, '')}`, { recursive: true }); writeFileSync(`${out}/${path}`, text); };
const json = (v) => JSON.stringify(v, null, 1) + '\n';

/** Whole-number box, kept on the canvas. */
const snap = ([x, y, w, h]) => { const a = Math.max(0, Math.floor(x)), b = Math.max(0, Math.floor(y)); return [a, b, Math.min(W, Math.ceil(x + w)) - a, Math.min(H, Math.ceil(y + h)) - b]; };
/** Lays boxes out in rows across the sheet. */
function pack(items) {
  let x = 0, y = 0, row = 0;
  for (const it of items) { const [, , w, h] = it.box; if (x + w > W) { x = 0; y += row + 4; row = 0; } it.at = [x, y]; x += w + 4; row = Math.max(row, h); }
  return y + row;
}
for (const pad of PADS) for (const theme of THEMES) {
  const d = drawPad(pad, themeFor(pad, theme.id)), items = [];
  for (const [name, p] of Object.entries(d.parts)) items.push({ name, art: p.down, box: snap(p.box) });
  if (Object.keys(d.sticks).length) for (const k of ['up', 'down']) items.push({ name: `cap_${k}`, art: d.sticks.left[k], box: d.sticks.left.box });
  const sheetH = pack(items), svg = (h, s) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}">${d.defs}${s}</svg>`;
  put(`themes/${theme.id}/${pad.id}/base.svg`, svg(H, d.base));
  put(`themes/${theme.id}/${pad.id}/overlay.svg`, svg(sheetH, items.map(({ art, box: [x, y, w, h], at }) => `<svg x="${at[0]}" y="${at[1]}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden">${art}</svg>`).join('')));
  // Icons for "only presses", one tile each.
  const k = drawKeys(pad, themeFor(pad, theme.id)), tiles = [];
  for (const [name, i] of Object.entries(k.icons)) { tiles.push([name, i.art]); if (i.fill) tiles.push([`${name}.lit`, i.fill]); }
  for (const [side, s] of Object.entries(k.stick)) tiles.push([`${side}.ring`, s.ring], [`${side}.edge`, s.arrow], [`${side}.cap`, s.cap], [`${side}.down`, s.down]);
  const across = 8, spot = (i) => [(i % across) * TILE, Math.floor(i / across) * TILE], keysW = across * TILE, keysH = Math.ceil(tiles.length / across) * TILE;
  put(`themes/${theme.id}/${pad.id}/keys.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${keysW}" height="${keysH}" viewBox="0 0 ${keysW} ${keysH}">${k.defs}${tiles.map(([, art], i) => `<svg x="${spot(i)[0]}" y="${spot(i)[1]}" width="${TILE}" height="${TILE}" viewBox="${-TILE / 2} ${-TILE / 2} ${TILE} ${TILE}" overflow="hidden">${art}</svg>`).join('')}</svg>`);
  if (theme !== THEMES[0]) continue;
  const src = (n) => { const i = items.find((q) => q.name === n); return [...i.at, i.box[2], i.box[3]]; };
  const layout = { id: pad.id, name: pad.name, canvas: { w: W, h: H }, sheet: { w: W, h: sheetH }, stickTravel: d.travel, parts: {}, sticks: {}, keys: { w: keysW, tiles: Object.fromEntries(tiles.map(([name], i) => [name, [...spot(i), TILE, TILE]])) } };
  for (const i of items) if (!i.name.startsWith('cap_')) layout.parts[i.name] = { src: src(i.name), dst: i.box.slice(0, 2) };
  for (const [side, s] of Object.entries(d.sticks)) layout.sticks[side] = { centre: s.at, neutral: src('cap_up'), pressed: src('cap_down') };
  put(`controllers/${pad.id}/layout.json`, json(layout));
}
for (const t of THEMES) {
  const c = themeFor(PADS[0], t.id);
  put(`themes/${t.id}/theme.json`, json({ id: t.id, name: t.name, palette: { shell: t.finish === 'line' ? '#3a3d44' : c.shell, accent: c.hot, ink: c.ink, background: mix(c.shell, '#000000', 0.6) + 'cc' }, animation: { pressFadeMs: 45, releaseFadeMs: 130, connectFadeMs: 220, disconnectFadeMs: 320 } }));
}
console.log(`${PADS.length} controllers, ${THEMES.length} finishes`);
