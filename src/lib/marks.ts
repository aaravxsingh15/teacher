import type { CopySet } from './copies';
export type Student = { id: string; roll: number; name: string };
/** A mark is a number or 'AB' for absent. A student with no entry has not been marked yet. */
export type Mark = number | 'AB';
export type Test = { id: string; name: string; date: string; max: number; marks: Record<string, Mark>; /** Marks per question, from adding up a paper. */ parts?: Record<string, number[]> };
export type Room = { id: string; name: string; students: Student[]; tests: Test[]; copies: CopySet[] };
export type Result = { student: Student; got: number | 'AB' | null; max: number; pct: number | null; grade: string; rank: number | null };

export const PASS = 33;
const BANDS: [number, string][] = [[91, 'A1'], [81, 'A2'], [71, 'B1'], [61, 'B2'], [51, 'C1'], [41, 'C2'], [PASS, 'D'], [0, 'E']];
/** CBSE scale, on the exact percentage: 90.9% is A2 and 32.9% is E. Nothing is rounded up. */
export const gradeOf = (pct: number) => BANDS.find(([min]) => pct >= min)![1];
export const byRoll = (a: Student, b: Student) => a.roll - b.roll || a.name.localeCompare(b.name);
/** Cut, not rounded, to one decimal, so a displayed 33% is never really 32.96%. */
export const showPct = (p: number) => `${Math.floor(p * 10 + 1e-9) / 10}%`;

/** Reads what was typed in a marks box. null means empty, undefined means not allowed. */
export function parseMark(raw: string, max: number): Mark | null | undefined {
  const s = raw.trim().replace(',', '.');
  if (!s) return null;
  if (/^(ab|a|absent)$/i.test(s)) return 'AB';
  if (!/^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(s)) return undefined;
  const n = Number(s);
  return n <= max ? n : undefined;
}

function rank(rows: Omit<Result, 'rank'>[]): Result[] {
  const pcts = rows.flatMap((r) => (r.pct === null ? [] : [r.pct]));
  // Equal marks share a rank and the next one is skipped: 1, 2, 2, 4.
  return rows.map((r) => ({ ...r, rank: r.pct === null ? null : 1 + pcts.filter((p) => p > r.pct! + 1e-9).length }));
}
const row = (student: Student, got: number | 'AB' | null, max: number) => {
  const pct = typeof got === 'number' ? (got * 100) / max : null;
  return { student, got, max, pct, grade: pct === null ? '' : gradeOf(pct) };
};
export function testResults(room: Room, test: Test): Result[] {
  return rank([...room.students].sort(byRoll).map((s) => row(s, test.marks[s.id] ?? null, test.max)));
}
/** All tests that have marks, added up. Absent counts as 0. A student with a test still unmarked has no total yet. */
export function overallResults(room: Room): Result[] {
  const tests = usedTests(room), max = sum(tests.map((t) => t.max));
  return rank([...room.students].sort(byRoll).map((s) => {
    const ms = tests.map((t) => t.marks[s.id]);
    if (!ms.length || ms.some((m) => m === undefined)) return row(s, null, max);
    if (ms.every((m) => m === 'AB')) return row(s, 'AB', max);
    return row(s, sum(ms.map((m) => (typeof m === 'number' ? m : 0))), max);
  }));
}
export const usedTests = (room: Room) => {
  const ids = new Set(room.students.map((s) => s.id));
  return [...room.tests].filter((t) => Object.keys(t.marks).some((id) => ids.has(id))).sort((a, b) => a.date.localeCompare(b.date));
};
const sum = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) * 100) / 100;

export function summary(rs: Result[]) {
  const done = rs.filter((r) => typeof r.got === 'number');
  const got = done.map((r) => r.got as number);
  return {
    marked: done.length,
    absent: rs.filter((r) => r.got === 'AB').length,
    left: rs.filter((r) => r.got === null).length,
    average: got.length ? Math.round((got.reduce((a, b) => a + b, 0) / got.length) * 10) / 10 : null,
    highest: got.length ? Math.max(...got) : null,
    lowest: got.length ? Math.min(...got) : null,
    passed: done.filter((r) => r.pct! >= PASS).length,
  };
}

/** Reads a pasted class list: "1 Asha", "1. Asha", "Asha", "Asha, 1", or columns copied from Excel. */
export function parseStudents(text: string, existing: Student[] = []): { roll: number; name: string }[] {
  const out: { roll: number; name: string }[] = [];
  const have = new Set(existing.map((s) => `${s.roll}|${s.name.toLowerCase()}`));
  let next = Math.max(0, ...existing.map((s) => s.roll)) + 1;
  for (const line of text.split(/\r?\n/)) {
    const l = line.trim();
    if (!l || /^(s\.?\s*no|sr\.?|roll|name)\b.*\bname\b|^name$/i.test(l) || /^name\b.*\broll\b/i.test(l)) continue;
    const front = /^(\d{1,6})\s*[.),:\t-]?\s*(\D.*)$/.exec(l), back = /^(\D.*?)\s*[\t,]\s*(\d{1,6})$/.exec(l);
    const roll = front ? Number(front[1]) : back ? Number(back[2]) : next;
    const name = (front ? front[2] : back ? back[1] : l).split('\t')[0].replace(/\s+/g, ' ').replace(/^[\s,.-]+|[\s,]+$/g, '').slice(0, 80);
    if (!name || /^\d+$/.test(name) || have.has(`${roll}|${name.toLowerCase()}`)) continue;
    have.add(`${roll}|${name.toLowerCase()}`);
    out.push({ roll, name }); next = Math.max(next, roll + 1);
  }
  return out;
}
export const repeatedRolls = (xs: { roll: number }[]) => [...new Set(xs.map((x) => x.roll).filter((r, i, a) => a.indexOf(r) !== i))];

export type Sheet = { title: string; about: string; head: string[]; rows: (string | number | null)[][]; foot: string };
const show = (r: Result) => [r.got === null ? null : r.got, r.pct === null ? null : showPct(r.pct), r.grade || null, r.rank];
export function sheetFor(room: Room, test: Test | null, who: { teacher: string; school: string }): Sheet {
  const rs = test ? testResults(room, test) : overallResults(room), s = summary(rs), tests = usedTests(room);
  return {
    title: `${room.name}: ${test ? test.name : 'All tests'}`,
    about: [who.school, who.teacher, test?.date && new Date(`${test.date}T12:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), `Maximum marks: ${test ? test.max : sum(tests.map((t) => t.max))}`].filter(Boolean).join('  |  '),
    head: test ? ['Roll', 'Name', `Marks (${test.max})`, 'Percent', 'Grade', 'Rank'] : ['Roll', 'Name', ...tests.map((t) => `${t.name} (${t.max})`), 'Total', 'Percent', 'Grade', 'Rank'],
    rows: rs.map((r) => [r.student.roll, r.student.name, ...(test ? [] : tests.map((t) => t.marks[r.student.id] ?? null)), ...show(r)]),
    foot: s.marked ? `Class average: ${s.average}   Highest: ${s.highest}   Lowest: ${s.lowest}   Passed: ${s.passed} of ${s.marked}   ${test ? 'Absent' : 'Absent for every test'}: ${s.absent}` : 'No marks entered yet',
  };
}
