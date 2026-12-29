// Joy-Cons: a pair held upright, or one on its own held sideways with its rail on top.
// Each half is measured upright around its own centre, then moved or turned into place.
// A Joy-Con on its own reports different button names, because the browser turns them to match
// how it is held: the lowest button is always face_down. The names below follow that.

/** Runs every x,y pair in a path through `at`. Only M, L, C and Z are used here. */
const turn = (d, at) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => at(+x, +y).map((v) => +v.toFixed(1)).join(','));

const OUTLINE = 'M95,-280L-2,-280C-58,-280 -95,-243 -95,-186L-95,186C-95,243 -58,280 -2,280L95,280Z';
const BUMPER = 'M66,-270L66,-291C66,-296 62,-299 57,-299L-6,-299C-72,-299 -113,-256 -113,-190L-113,-150C-113,-146 -110,-143 -106,-143L-86,-143L-60,-250Z';
const TRIGGER = 'M26,-285L26,-309C26,-314 23,-317 18,-317L-5,-317C-72,-318 -118,-279 -128,-226C-129,-217 -124,-212 -117,-212L-100,-212L-70,-280Z';
const RAIL = 'M94,-256L104,-256C107,-256 109,-254 109,-251L109,251C109,254 107,256 104,256L94,256Z';
const SIDE = (y) => `M100,${y - 36}L113,${y - 36}C117,${y - 36} 119,${y - 34} 119,${y - 30}L119,${y + 30}C119,${y + 34} 117,${y + 36} 113,${y + 36}L100,${y + 36}Z`;

// [spot, x, y, radius, outline, mark]
const LEFT = [['up', 0, -36, 22, 'round', 'arrow', 0], ['right', 43, 7, 22, 'round', 'arrow', 90], ['down', 0, 50, 22, 'round', 'arrow', 180], ['left', -43, 7, 22, 'round', 'arrow', 270], ['minus', 55, -226, 15, 'bar', ''], ['capture', 30, 126, 15, 'square', 'dot']];
const RIGHT = [['x', 0, -183, 22, 'round', 'X'], ['a', 43, -140, 22, 'round', 'A'], ['b', 0, -97, 22, 'round', 'B'], ['y', -43, -140, 22, 'round', 'Y'], ['plus', -55, -226, 16, 'plus', ''], ['home', -30, 126, 17, 'round', 'home']];
// Joy-Con 2: no rail sticking out, bigger SL and SR, and a C button under Home.
const FLAT = 'M94,-232L98,-232C100,-232 102,-230 102,-227L102,227C102,230 100,232 98,232L94,232Z';
const SIDE2 = (y) => `M96,${y - 50}L106,${y - 50}C111,${y - 50} 113,${y - 48} 113,${y - 43}L113,${y + 43}C113,${y + 48} 111,${y + 50} 106,${y + 50}L96,${y + 50}Z`;
const RIGHT2 = [...RIGHT.filter((b) => b[0] !== 'home'), ['home', -30, 118, 17, 'round', 'home'], ['chat', -30, 172, 16, 'square', 'C']];
export const PAIR = {
  L: { up: 'dpad_up', right: 'dpad_right', down: 'dpad_down', left: 'dpad_left', minus: 'back', capture: 'capture', bumper: 'bumper_l', trigger: 'trigger_l', sl: 'sl_l', sr: 'sr_l', stick: 'left' },
  R: { x: 'face_up', a: 'face_right', b: 'face_down', y: 'face_left', plus: 'start', home: 'guide', chat: 'chat', bumper: 'bumper_r', trigger: 'trigger_r', sl: 'sl_r', sr: 'sr_r', stick: 'right' },
};
export const ALONE = {
  L: { left: 'face_down', down: 'face_right', up: 'face_left', right: 'face_up', minus: 'start', capture: 'guide', bumper: 'back', trigger: 'trigger_l', sl: 'bumper_l', sr: 'bumper_r', stick: 'left' },
  R: { a: 'face_down', x: 'face_right', b: 'face_left', y: 'face_up', plus: 'start', home: 'guide', chat: 'chat', bumper: 'back', trigger: 'trigger_r', sl: 'bumper_l', sr: 'bumper_r', stick: 'left' },
};

function half(side, names, { x: ox, y: oy, k, angle }, two = false) {
  const f = side === 'L' ? 1 : -1, s = Math.round(Math.sin(angle * Math.PI / 180)), c = Math.round(Math.cos(angle * Math.PI / 180));
  const at = (x, y) => [ox + (x * c - y * s) * k, oy + (x * s + y * c) * k], shape = (d) => turn(d, (x, y) => at(x * f, y));
  // SL is the upper one on the left Joy-Con and the lower one on the right, so it is on the left when held sideways.
  return {
    side, body: shape(OUTLINE), rail: shape(two ? FLAT : RAIL), k,
    edges: [['trigger', names.trigger, shape(TRIGGER)], ['bumper', names.bumper, shape(BUMPER)], ['side', names.sl, shape((two ? SIDE2 : SIDE)(-118 * f))], ['side', names.sr, shape((two ? SIDE2 : SIDE)(118 * f))]],
    buttons: (side === 'L' ? LEFT : two ? RIGHT2 : RIGHT).map(([spot, x, y, r, kind, mark, a = 0]) => { const [px, py] = at(x, y); return { part: names[spot], spot, x: px, y: py, r: r * k, kind, mark, angle: angle + a }; }),
    stick: { name: names.stick, at: at(0, side === 'L' ? -140 : 7) },
    board: shape('M-70,-150L70,-150L70,150L20,150L-10,190L-70,190Z'), cell: shape('M-58,60L58,60L58,205L-58,205Z'),
  };
}
const joy = (id, name, halves, stickR, two = false) => ({ id, name, stock: two ? 'neon2' : 'neon', two, halves, body: halves.map((h) => h.body).join(''), sticks: Object.fromEntries(halves.map((h) => [h.stick.name, h.stick.at])), stickR });
const set = (id, name, two) => [
  joy(id, `${name} pair`, [half('L', PAIR.L, { x: 330, y: 372, k: 1, angle: 0 }, two), half('R', PAIR.R, { x: 670, y: 372, k: 1, angle: 0 }, two)], 38, two),
  joy(`${id}-l`, `${name} left`, [half('L', ALONE.L, { x: 520, y: 372, k: 1.38, angle: -90 }, two)], 52, two),
  joy(`${id}-r`, `${name} right`, [half('R', ALONE.R, { x: 480, y: 372, k: 1.38, angle: 90 }, two)], 52, two),
];
export const JOYCONS = [...set('joycon', 'Joy-Con', false), ...set('joycon2', 'Joy-Con 2', true)];
