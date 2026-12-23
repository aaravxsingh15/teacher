import { describe, expect, it } from 'vitest';
import { gradeOf, overallResults, parseMark, parseStudents, repeatedRolls, sheetFor, showPct, summary, testResults, type Room } from './marks';
const st = (n: number) => ({ id: `s${n}`, roll: n, name: `Student ${n}` });
const room = (tests: Room['tests'], n = 5): Room => ({ id: 'r', name: '10 B', tests, copies: [], students: Array.from({ length: n }, (_, i) => st(i + 1)).reverse() });
const t = (id: string, max: number, marks: Room['tests'][0]['marks'], date = '2027-01-01') => ({ id, name: id, date, max, marks });

describe('grades', () => {
  it('uses CBSE bands without rounding up', () => {
    expect([100, 91, 90.9, 81, 71, 61, 51, 41, 40.9, 33, 32.99, 0].map(gradeOf)).toEqual(['A1', 'A1', 'A2', 'A2', 'B1', 'B2', 'C1', 'C2', 'D', 'D', 'E', 'E']);
  });
  it('has no floating point slips for any whole mark', () => {
    for (const max of [20, 25, 30, 40, 50, 80, 100]) for (let m = 0; m <= max; m++) {
      const [r] = testResults(room([], 1), t('x', max, { s1: m }));
      expect(r.grade === 'E').toBe(m * 100 < 33 * max);
      expect(r.grade === 'A1').toBe(m * 100 >= 91 * max);
    }
  });
  it('never shows a percentage higher than it is', () => { expect(showPct(32.96)).toBe('32.9%'); expect(showPct(33)).toBe('33%'); expect(showPct(200 / 3)).toBe('66.6%'); });
});
describe('one test', () => {
  const rs = testResults(room([]), t('x', 40, { s1: 38, s2: 30, s3: 30, s4: 12, s5: 'AB' }));
  it('shares ranks for ties, leaves absent out and sorts by roll', () => {
    expect(rs.map((r) => r.student.roll)).toEqual([1, 2, 3, 4, 5]);
    expect(rs.map((r) => r.rank)).toEqual([1, 2, 2, 4, null]);
  });
  it('summarises only students who sat it', () => expect(summary(rs)).toEqual({ marked: 4, absent: 1, left: 0, average: 27.5, highest: 38, lowest: 12, passed: 3 }));
  it('treats zero as a mark, not as empty', () => {
    const r = testResults(room([], 2), t('x', 40, { s1: 0 }));
    expect(r.map((x) => [x.got, x.rank, x.grade])).toEqual([[0, 1, 'E'], [null, null, '']]);
  });
});
describe('all tests together', () => {
  it('counts absent as 0, waits for missing marks and ignores unused tests', () => {
    const rs = overallResults(room([t('a', 40, { s1: 40, s2: 20.5, s3: 'AB', s4: 10 }), t('b', 60, { s1: 'AB', s2: 30, s3: 'AB' }), t('c', 100, {})], 4));
    expect(rs.map((r) => [r.got, r.max, r.rank])).toEqual([[40, 100, 2], [50.5, 100, 1], ['AB', 100, null], [null, 100, null]]);
  });
  it('adds decimals cleanly', () => expect(overallResults(room([t('a', 1, { s1: 0.1 }), t('b', 1, { s1: 0.2 })], 1))[0].got).toBe(0.3));
  it('has nothing to rank with no tests', () => expect(overallResults(room([], 1))[0]).toMatchObject({ got: null, rank: null }));
});
it('reads marks boxes', () => {
  expect(['', ' 12 ', '12.5', '40', 'ab', 'A', '0', '12.', '12,5'].map((x) => parseMark(x, 40))).toEqual([null, 12, 12.5, 40, 'AB', 'AB', 0, 12, 12.5]);
  for (const bad of ['41', '-1', '1e1', 'x', '1.234', '.', '12 13']) expect(parseMark(bad, 40)).toBeUndefined();
});
describe('pasted class lists', () => {
  const p = (s: string, ...e: Parameters<typeof parseStudents>[1] & object) => parseStudents(s, e).map((x) => `${x.roll}:${x.name}`);
  it('reads the usual shapes', () => {
    expect(p('Asha\n\nRavi  Kumar\n')).toEqual(['1:Asha', '2:Ravi Kumar']);
    expect(p('1. Asha\n2) Ravi\n3 Meera\n14\tZoya\n5 - Om')).toEqual(['1:Asha', '2:Ravi', '3:Meera', '14:Zoya', '5:Om']);
    expect(p('Roll No\tName\n1\tAsha\t9876543210\nS.No, Name\nRavi, 7')).toEqual(['1:Asha', '7:Ravi']);
  });
  it('keeps names that look like headings', () => expect(p('Roland D’Souza\nSri Nameeta\nNamrata')).toEqual(['1:Roland D’Souza', '2:Sri Nameeta', '3:Namrata']));
  it('continues numbering and skips exact repeats', () => expect(p('1 Student 1\nNew Girl', st(1), st(4))).toEqual(['5:New Girl']));
  it('spots repeated rolls', () => expect(repeatedRolls([{ roll: 1 }, { roll: 2 }, { roll: 1 }])).toEqual([1]));
});
it('builds sheets with matching columns', () => {
  const r = room([t('UT1', 40, { s1: 38, s2: 'AB' }), t('UT2', 20, { s1: 10, s2: 5 })], 2), who = { teacher: 'Dr. A', school: 'GVS' };
  const all = sheetFor(r, null, who), one = sheetFor(r, r.tests[0], who);
  expect(all.head).toEqual(['Roll', 'Name', 'UT1 (40)', 'UT2 (20)', 'Total', 'Percent', 'Grade', 'Rank']);
  expect(all.rows).toEqual([[1, 'Student 1', 38, 10, 48, '80%', 'B1', 1], [2, 'Student 2', 'AB', 5, 5, '8.3%', 'E', 2]]);
  expect(one.rows[1]).toEqual([2, 'Student 2', 'AB', null, null, null]);
  for (const s of [all, one]) for (const x of s.rows) expect(x).toHaveLength(s.head.length);
});
