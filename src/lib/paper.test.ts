import { describe, expect, it } from 'vitest';
import { anotherSet, createPaper, question, TOPICS, type Paper, type QA } from './paper';
import { paperCanShow } from './paperPdf';
// Every answer is checked by reading the printed question and working it out a second, separate way.
const seeded = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', V2: Record<string, (d: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
function ev(s: string, x = 0, y = 0): number {
  let e = s.replace(/(\d*) ?(sin|cos|tan)² (\d+)°/g, (_, k, f, d) => `(${k || 1}*${V2[f]((d * Math.PI) / 180) ** 2})`)
    .replace(/\{([^|]+)\|([^}]+)\}/g, '((($1))/(($2)))').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\[/g, '(').replace(/\]/g, ')')
    .replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `**(${[...m].map((c) => (c === '⁻' ? '-' : SUP.indexOf(c))).join('')})`)
    .replace(/(\d)√(\d+)/g, '$1*Math.sqrt($2)').replace(/√(\d+)/g, 'Math.sqrt($1)')
    .replace(/(\d|\))(?=[xy(])/g, '$1*').replace(/-x\*\*/g, '-1*x**');
  e = e.replace(/(^|[(+*/ ])-(\d+|x)\*\*/g, '$1-1*$2**');
  return Function('x', 'y', `return ${e}`)(x, y);
}
const nums = (s: string) => (s.replace(/−/g, '-').match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const near = (a: number, b: number) => { expect(Number.isFinite(a)).toBe(true); expect(Math.abs(a - b)).toBeLessThan(1e-6 * Math.max(1, Math.abs(b))); };
const same = (a: string, b: string) => { for (const x of [-2.3, 0.7, 1.9, 5]) near(ev(a, x), ev(b, x)); };
const body = (q: string) => q.replace(/^[^:]*?(: |value of )/, '').replace(/\.$/, '');
const values = (s: string) => s.split(/, | or |\((?:i|ii)\) /).filter((t) => t.trim()).map((t) => ev(t.replace(/^.*= /, '').replace(/ \(.*| (cm[²³]?|units)$/g, '')));
const heron = (a: number, b: number, c: number) => { const s = (a + b + c) / 2; return Math.sqrt(s * (s - a) * (s - b) * (s - c)); };
const value = (z: QA) => near(ev(body(z.q)), ev(z.a.split(' = ').pop()!));

const CHECK: Record<string, (z: QA, hard: boolean) => void> = {
  integers: value, fractions: value, exponents: value, surds: (z, h) => (h ? near(ev(/\{.*\}/.exec(z.q)![0]), ev(z.a)) : value(z)),
  trig: (z, h) => { if (h) return value(z); const F = { sin: [Math.sin, Math.asin], cos: [Math.cos, Math.acos], tan: [Math.tan, Math.atan] } as const, f = (s: string) => s as keyof typeof F; const [, g, k, m] = /If (\w+) .* find (\w+) A and (\w+) A/.exec(z.q)!, [p, q] = nums(z.q), A = F[f(g)][1](p / q), [c, t] = values(z.a); expect(z.a).toMatch(new RegExp(`^${k} A.*, ${m} A`)); near(c, F[f(k)][0](A)); near(t, F[f(m)][0](A)); },
  hcf: (z) => { const [a, b] = nums(z.q), [h, l] = nums(z.a); let k = Math.min(a, b); while (a % k || b % k) k--; let m = Math.max(a, b); while (m % a || m % b) m++; expect([h, l]).toEqual([k, m]); },
  ratio: (z, h) => { const [t, p, q] = h ? [nums(z.q)[2], nums(z.q)[0], nums(z.q)[1]] : nums(z.q), [a, b] = nums(z.a); near(a / b, p / q); near(h ? Math.abs(a - b) : a + b, t); expect(t).toBeGreaterThan(0); },
  percent: (z, h) => { const [p, k] = nums(z.q), a = Number(z.a); if (h) near(a + (a * p) / 100, k); else near(a, k * (p / 100)); },
  interest: (z, h) => { const [P, R, t] = nums(z.q), [a] = nums(z.a); if (h) near((P * a * t) / 100, R); else near(a, P * (R / 100) * t); },
  equation: (z) => { const [l, r] = body(z.q).split(' = '), [x] = values(z.a); near(ev(l, x), ev(r, x)); expect(Math.abs(ev(l, x + 1) - ev(r, x + 1))).toBeGreaterThan(0.5); },
  profit: (z, h) => { const loss = z.q.includes('loss'), [a, b] = nums(z.q), [v] = nums(z.a); if (h) near(v * (1 + ((loss ? -1 : 1) * b) / 100), a); else near(((b - a) / a) * 100, loss ? -v : v); },
  compound: (z) => { const [P, t, R] = nums(z.q), [A, I] = nums(z.a); let v = P; for (let i = 0; i < t; i++) v += (v * R) / 100; near(A, v); near(I, v - P); },
  identities: (z) => same(body(z.q), z.a), factorise: (z) => same(body(z.q), z.a),
  remainder: (z) => { const m = /p\(x\) = (.*) is divided by x ([−+]) (\d+)/.exec(z.q)!; near(ev(m[1], m[2] === '−' ? +m[3] : -m[3]), ev(z.a)); },
  heron: (z, h) => { const [a, b, c, p] = nums(z.q), k = h ? p / (a + b + c) : 1; near(heron(a * k, b * k, c * k), nums(z.a)[0]); },
  mean: (z, h) => { const v = nums(z.q), [a] = nums(z.a); const xs = h ? [...v.slice(0, -1), a] : v; near(xs.reduce((s, x) => s + x, 0) / xs.length, h ? v[v.length - 1] : a); expect(Math.min(...xs)).toBeGreaterThan(0); },
  solids: (z, h) => { const [R, H] = nums(z.q), v = nums(z.a); if (h) { const given = z.q.includes('and slant'); near(v[0], given ? Math.sqrt(H * H - R * R) : Math.hypot(R, H)); expect(z.a.startsWith(given ? 'Height' : 'Slant')).toBe(true); near(v[1], (22 / 7) * R * (given ? H : v[0])); } else near(v[0], (22 / 7) * R * R * H); },
  quadratic: (z, h) => { if (h) expect(/\{|\/|or/.test(z.a)).toBe(true); const p = body(z.q).replace(' = 0', ''), xs = values(z.a); for (const x of xs) near(ev(p, x) + 1, 1); if (xs.length === 1) expect(ev(p, xs[0] + 1) - ev(p, xs[0] - 1)).toBeCloseTo(0); else expect(xs[0]).not.toBe(xs[1]); },
  pair: (z) => { const [x, y] = values(z.a), es = body(z.q).split(' and '); for (const e of es) { const [l, r] = e.split(' = '); near(ev(l, x, y), ev(r)); } const g = es.map((e) => { const l = e.split(' = ')[0]; return [ev(l, 1, 0), ev(l, 0, 1)]; }); expect(g[0][0] * g[1][1]).not.toBe(g[0][1] * g[1][0]); },
  ap: (z, h) => { const [k, a, b] = nums(z.q); let t = a, s = a; for (let i = 1; i < k; i++) { t += b - a; s += t; } near(ev(z.a), h ? s : t); },
  coordinates: (z, h) => { const [x, y, u, v, m, k] = nums(z.q); if (!h) return near(ev(z.a.replace(' units', '')), Math.hypot(u - x, v - y)); const [p, q] = z.a.slice(1, -1).split(', ').map((s) => ev(s)); near(p, x + ((u - x) * m) / (m + k)); near(q, y + ((v - y) * m) / (m + k)); },
  sector: (z, h) => { const [R, t] = nums(z.q), v = ev(z.a.replace(/ cm²?$/, '')), c = (22 / 7) * (t / 360); near(v, h ? c * 2 * R + 2 * R : c * R * R); },
  probability: (z, h) => { const [a, b, c] = nums(z.q), t = a + b + c, [p, q] = values(z.a); near(p, h ? 1 - a / t : a / t); near(q, h ? (a + c) / t : b / t); },
};
describe.each(TOPICS.map((t) => [t.name, t] as const))('%s', (_, t) => {
  it.each(['Easy', 'Hard'] as const)('has the right answer 1500 times: %s', (level) => {
    const r = seeded(TOPICS.indexOf(t) * 7 + level.length), seen = new Set<string>();
    for (let i = 0; i < 1500; i++) {
      const z = t.make(r, level === 'Hard'); seen.add(z.q);
      try { CHECK[t.id](z, level === 'Hard'); } catch (e) { throw new Error(`${z.q}  =>  ${z.a}\n${(e as Error).message}`); }
      expect(z.q + ' ' + z.a).not.toMatch(/NaN|undefined|Infinity|-|\.\d{3}/);
    }
    expect(seen.size).toBeGreaterThan(30);
  });
});
it('makes another set with new numbers, keeping her own questions and marks', () => {
  const items = TOPICS.map((t) => question(t, 'Easy', 3, [])!), own = { id: 'o', topic: 'own', level: 'Easy' as const, marks: 5, q: 'Prove it.', a: '' };
  const p: Paper = { id: 'p', at: 0, title: 'Unit Test', klass: '10 B', time: '', items: [...items, own] }, b = anotherSet(p);
  expect(b.title).toBe('Unit Test, Set B'); expect(anotherSet(b).title).toBe('Unit Test, Set C');
  expect(b.items.map((i) => [i.topic, i.marks])).toEqual(p.items.map((i) => [i.topic, i.marks]));
  items.forEach((i, k) => expect(b.items[k].q).not.toBe(i.q)); expect(b.items.at(-1)!.q).toBe('Prove it.');
});
it('fills a 20 question paper from any one topic without repeats, using only signs the PDF can print', () => {
  for (const t of TOPICS) for (const l of ['Easy', 'Hard'] as const) {
    const p = createPaper('T', '9', [t], l, 20); expect(new Set(p.items.map((i) => i.q)).size).toBe(20);
    for (const i of p.items) expect(paperCanShow(i.q + i.a), i.q).toBe(true);
  }
  expect(createPaper('T', '9', TOPICS.slice(0, 3), 'Easy', 10).items.map((i) => i.topic).join()).toBe('integers,integers,integers,integers,fractions,fractions,fractions,hcf,hcf,hcf');
  expect(paperCanShow('गणित')).toBe(false);
});
