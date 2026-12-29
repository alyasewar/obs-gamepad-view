// node --test tools/joycon2.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { decode, stick, combine } from '../web/joycon2.js';

test('buttons have the right names', () => {
  assert.deepEqual(decode('R 084000 000880').held, ['a', 'chat']);
  assert.deepEqual(decode('L 000182 000880').held, ['up', 'trigger', 'minus']);
  assert.equal(decode('nonsense'), null);
});
test('both stick numbers come out of three bytes', () => { const d = decode('L 000000 bc3a12'); assert.deepEqual([d.x, d.y], [0xabc, 0x123]); });
test('a stick off centre at rest reads as still, and reaches the edge', () => {
  const s = stick(); for (let i = 0; i < 10; i++) assert.deepEqual(s(2110, 1990), [0, 0]);
  const [x, y] = s(2110, 1990 + 1300); assert.ok(Math.abs(x) < 0.01 && y < -0.95, `${x} ${y}`);
});
test('one Joy-Con is turned sideways, two are not', () => {
  const L = { held: ['left', 'sl'], x: 0, y: -1 }, R = { held: ['a', 'chat'], x: 0, y: -1 };
  // Rail on top, the top of the left one points left and the top of the right one points right.
  const l = combine({ L, R: null }), r = combine({ L: null, R }), both = combine({ L, R });
  assert.deepEqual([l.lx, l.ly], [-1, -0]); assert.deepEqual(l.parts, { face_down: 1, bumper_l: 1 });
  assert.deepEqual([r.lx, r.ly], [1, 0]); assert.deepEqual(r.parts, { face_down: 1, chat: 1 });
  assert.deepEqual([both.ly, both.ry], [-1, -1]); assert.deepEqual(both.parts, { dpad_left: 1, sl_l: 1, face_right: 1, chat: 1 });
});
