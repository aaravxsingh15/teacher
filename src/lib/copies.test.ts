import { expect, it } from 'vitest';
import { addUp, leftAt, listFor, pendingText, progress, tickAll, toggle, type CopySet } from './copies';
import type { Room } from './marks';
const room: Room = { id: 'r', name: '10 B', tests: [], copies: [], students: [3, 1, 2].map((n) => ({ id: `s${n}`, roll: n, name: `S${n}` })) };
const c: CopySet = { id: 'c', name: 'Homework', due: '2027-01-08', at: {} };
it('moves copies through the stages and back, one step at a time', () => {
  let x = toggle(c, 's1', 1); expect(x.at).toEqual({ s1: 1 });
  expect(toggle(x, 's2', 2)).toBe(x); // cannot check what was never submitted
  x = toggle(x, 's1', 2); expect(toggle(x, 's1', 1)).toBe(x); // cannot un-submit a checked copy
  expect(toggle(x, 's1', 2).at).toEqual({ s1: 1 });
  expect(toggle(toggle(c, 's1', 1), 's1', 1).at).toEqual({});
});
it('ticks everyone left without disturbing the rest', () => {
  const x = tickAll(room, { ...c, at: { s1: 3 } }, 1); expect(x.at).toEqual({ s1: 3, s2: 1, s3: 1 });
  expect(tickAll(room, { ...c, at: { s1: 1 } }, 2).at).toEqual({ s1: 2 });
});
it('lists and counts each stage by roll number', () => {
  const x = { ...c, at: { s1: 2, s2: 1 } as const };
  expect(listFor(room, x, 1).map((s) => s.roll)).toEqual([1, 2, 3]);
  expect(listFor(room, x, 2).map((s) => s.roll)).toEqual([1, 2]);
  expect(leftAt(room, x, 3).map((s) => s.roll)).toEqual([1]);
  expect(progress(room, x)).toBe('1 not submitted, 1 to check, 1 to return');
  expect(progress(room, { ...c, at: { s1: 3, s2: 3, s3: 3 } })).toBe('All returned');
  expect(pendingText(room, x)).toBe('Homework, 10 B\nNot submitted yet:\n3. S3');
});
it('adds halves and decimals cleanly', () => { expect(addUp([0.5, 1.5, 2])).toBe(4); expect(addUp([0.1, 0.2])).toBe(0.3); expect(addUp([])).toBe(0); });
