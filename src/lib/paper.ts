// Maths questions made by calculation, so every answer in the key is exact. {a|b} is written as a stacked fraction.
export type Rand = () => number;
export type Level = 'Easy' | 'Hard';
export type QA = { q: string; a: string };
export type Topic = { id: string; name: string; classes: number[]; marks: number; make: (r: Rand, hard: boolean) => QA };
export type Item = QA & { id: string; topic: string; level: Level; marks: number };
export type Paper = { id: string; at: number; title: string; klass: string; time: string; items: Item[] };

const int = (r: Rand, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const pick = <T,>(r: Rand, xs: readonly T[]) => xs[int(r, 0, xs.length - 1)];
const nz = (r: Rand, a: number, b: number): number => int(r, a, b) || nz(r, a, b);
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
const n = (x: number) => (x < 0 ? `−${-x}` : String(x));
const br = (x: number) => (x < 0 ? `(${n(x)})` : n(x));
export function fr(a: number, b: number) {
  if (b < 0) { a = -a; b = -b; }
  const g = gcd(a, b); a /= g; b /= g;
  return b === 1 ? n(a) : `${a < 0 ? '−' : ''}{${Math.abs(a)}|${b}}`;
}
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (k: number) => (k < 0 ? '⁻' : '') + [...String(Math.abs(k))].map((d) => SUP[+d]).join('');
/** Writes a polynomial from its highest power down: [1, -5, 6] is x² − 5x + 6. */
export function poly(c: number[], v = 'x') {
  let out = '';
  c.forEach((k, i) => {
    if (!k) return;
    const p = c.length - 1 - i, body = `${Math.abs(k) === 1 && p ? '' : Math.abs(k)}${p ? v : ''}${p > 1 ? sup(p) : ''}`;
    out += out ? (k < 0 ? ` − ${body}` : ` + ${body}`) : (k < 0 ? '−' : '') + body;
  });
  return out || '0';
}
const linear = (a: number, b: number, v1 = 'x', v2 = 'y') => poly([a, 0], v1) + (b < 0 ? ' − ' : ' + ') + poly([Math.abs(b), 0], v2);
const money = (x: number) => `₹${Number.isInteger(x) ? x : x.toFixed(2)}`;
function surd(k: number) { let out = 1; for (let i = 2; i * i <= k; i++) while (k % (i * i) === 0) { k /= i * i; out *= i; } return [out, k] as const; }
const root = (k: number) => { const [o, i] = surd(k); return i === 1 ? String(o) : `${o === 1 ? '' : o}√${i}`; };
const name = (a: number, b: number) => `(${poly([a, b])})`;
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61]] as const;
/** Cones whose radius is a multiple of 7 and whose slant height is a whole number. */
const CONES = [7, 14, 21, 28, 35, 42, 49, 56, 63, 70].flatMap((R) => Array.from({ length: 140 }, (_, i) => [R, i + 5, Math.hypot(R, i + 5)]).filter(([, , L]) => Number.isInteger(L)));
const T = (id: string, name: string, classes: number[], marks: number, make: Topic['make']): Topic => ({ id, name, classes, marks, make });

export const TOPICS: Topic[] = [
  T('integers', 'Integers', [6, 7], 1, (r, h) => {
    const [a, b, c, d] = [nz(r, -15, 15), nz(r, -15, 15), nz(r, -15, 15), nz(r, -9, 9)];
    return h ? { q: `Find the value of ${br(d)} × [${n(a)} − ${br(b)}] + ${br(c)}.`, a: n(d * (a - b) + c) } : { q: `Find the value of ${br(a)} + ${br(b)} − ${br(c)}.`, a: n(a + b - c) };
  }),
  T('fractions', 'Fractions', [6, 7], 2, (r, h) => {
    const b = int(r, 2, 9), d = int(r, 2, 9), a = int(r, 1, b - 1), c = int(r, 1, d - 1), f = int(r, 2, 6), e = int(r, 1, f - 1);
    return h ? { q: `Simplify: {${a}|${b}} ÷ {${c}|${d}} + {${e}|${f}}`, a: fr(a * d * f + e * b * c, b * c * f) } : { q: `Simplify: {${a}|${b}} + {${c}|${d}}`, a: fr(a * d + c * b, b * d) };
  }),
  T('hcf', 'HCF and LCM', [6, 10], 2, (r, h) => {
    const g = h ? int(r, 6, 18) : int(r, 2, 9); let p = int(r, 2, h ? 13 : 7), q = int(r, 2, h ? 13 : 7); while (gcd(p, q) > 1) { p = int(r, 2, 13); q = int(r, 2, 13); }
    return { q: `Find the HCF and LCM of ${g * p} and ${g * q}${h ? ' by prime factorisation' : ''}.`, a: `HCF = ${g}, LCM = ${lcm(g * p, g * q)}` };
  }),
  T('ratio', 'Ratio', [6, 7], 2, (r, h) => {
    let p = int(r, 1, 7), q = int(r, 2, 9); while (gcd(p, q) > 1) { p = int(r, 1, 7); q = int(r, 2, 9); }
    const k = int(r, 3, 30) * 10;
    if (!h) return { q: `Divide ₹${k * (p + q)} between Asha and Ravi in the ratio ${p} : ${q}.`, a: `Asha ₹${k * p}, Ravi ₹${k * q}` };
    if (p === q) p++;
    return { q: `Two numbers are in the ratio ${p} : ${q}. Their difference is ${Math.abs(p - q) * k}. Find the numbers.`, a: `${p * k} and ${q * k}` };
  }),
  T('percent', 'Percentage', [7, 8], 2, (r, h) => {
    const p = int(r, 1, 11) * 5, k = int(r, 2, 40) * 20;
    return h ? { q: `A number increased by ${p}% becomes ${(k * (100 + p)) / 100}. Find the number.`, a: String(k) } : { q: `Find ${p}% of ${k}.`, a: String((k * p) / 100) };
  }),
  T('interest', 'Simple interest', [7, 8], 2, (r, h) => {
    const P = int(r, 5, 80) * 100, R = int(r, 3, 12), t = int(r, 2, 6), I = (P * R * t) / 100;
    return h ? { q: `At what rate per cent per year will ₹${P} earn a simple interest of ₹${I} in ${t} years?`, a: `${R}% per year` } : { q: `Find the simple interest on ₹${P} at ${R}% per year for ${t} years.`, a: `₹${I}` };
  }),
  T('equation', 'Linear equations in one variable', [7, 8], 2, (r, h) => {
    const x = nz(r, -9, 12), a = int(r, 3, 9), b = nz(r, -12, 12), c = int(r, 2, a - 1);
    return { q: `Solve: ${poly([a, b])} = ${h ? poly([c, a * x + b - c * x]) : n(a * x + b)}`, a: `x = ${n(x)}` };
  }),
  T('profit', 'Profit and loss', [7, 8], 2, (r, h) => {
    const c = int(r, 2, 40) * 100, p = int(r, 1, 8) * 5, gain = r() < 0.5, s = (c * (100 + (gain ? p : -p))) / 100, w = gain ? 'profit' : 'loss';
    return h ? { q: `By selling a bag for ₹${s}, a shopkeeper makes a ${w} of ${p}%. Find the cost price.`, a: `₹${c}` } : { q: `A bag bought for ₹${c} is sold for ₹${s}. Find the ${w} per cent.`, a: `${p}% ${w}` };
  }),
  T('compound', 'Compound interest', [8], 3, (r, h) => {
    const P = int(r, 1, 9) * 10000, R = pick(r, [4, 5, 6, 8, 10, 12]), t = h ? 3 : 2, A = (P * (100 + R) ** t) / 100 ** t;
    return { q: `Find the amount and the compound interest on ₹${P} for ${t} years at ${R}% per year, compounded yearly.`, a: `Amount = ${money(A)}, interest = ${money(A - P)}` };
  }),
  T('exponents', 'Exponents', [7, 8], 2, (r, h) => {
    if (h) { const b = int(r, 3, 10); let a = int(r, 2, b - 1); while (gcd(a, b) > 1) a--; if (a < 1) a = 1; const k = int(r, 2, 3); return { q: `Evaluate: ({${a}|${b}})${sup(-k)}`, a: fr(b ** k, a ** k) }; }
    const b = int(r, 2, 5), x = int(r, 3, 7), y = int(r, 2, 6), z = x + y - int(r, 2, 4);
    return { q: `Simplify and find the value of ${b}${sup(x)} × ${b}${sup(y)} ÷ ${b}${sup(z)}.`, a: `${b}${sup(x + y - z)} = ${b ** (x + y - z)}` };
  }),
  T('identities', 'Algebraic identities', [8, 9], 2, (r, h) => {
    const a = int(r, 1, 6), b = nz(r, -9, 9), d = nz(r, -9, 9);
    return h ? { q: `Expand: ${name(a, b)}${name(a, d)}`, a: poly([a * a, a * (b + d), b * d]) } : { q: `Expand: ${name(a, b)}²`, a: poly([a * a, 2 * a * b, b * b]) };
  }),
  T('factorise', 'Factorisation', [8, 9], 2, (r, h) => {
    const p = nz(r, -9, 9), q = nz(r, -9, 9); let a = h ? int(r, 2, 5) : 1; while (gcd(a, p) > 1) a = a > 1 ? a - 1 : 1;
    return { q: `Factorise: ${poly([a, a * q + p, p * q])}`, a: a === 1 && p === q ? `${name(1, p)}²` : `${name(a, p)}${name(1, q)}` };
  }),
  T('remainder', 'Remainder theorem', [9], 2, (r, h) => {
    const k = nz(r, h ? -3 : 1, 3), c = [int(r, 1, 4), int(r, -5, 5), int(r, -7, 7), int(r, -9, 9)], v = c.reduce((s, x) => s * k + x, 0);
    return { q: `Find the remainder when p(x) = ${poly(c)} is divided by ${poly([1, -k])}.`, a: n(v) };
  }),
  T('surds', 'Surds', [9], 2, (r, h) => {
    const s = pick(r, [2, 3, 5, 6, 7]);
    if (h) { let b = int(r, 2, 19); while (b === s || surd(b)[0] > 1) b = int(r, 2, 19); const [x, y] = [Math.max(s, b), Math.min(s, b)], t = `√${x} + √${y}`; return { q: `Rationalise the denominator of {1|√${x} − √${y}}.`, a: x - y === 1 ? t : `{${t}|${x - y}}` }; }
    const a = int(r, 2, 7), b = int(r, 2, 7); return { q: `Simplify: √${a * a * s} + √${b * b * s}`, a: `${a + b}√${s}` };
  }),
  T('heron', 'Heron’s formula', [9], 3, (r, h) => {
    const [a, b, c, A] = pick(r, [[13, 14, 15, 84], [7, 15, 20, 42], [9, 10, 17, 36], [13, 20, 21, 126], [10, 13, 13, 60], [17, 25, 28, 210], [8, 15, 17, 60], [5, 12, 13, 30]]), k = int(r, 1, 4);
    return h ? { q: `The sides of a triangle are in the ratio ${a} : ${b} : ${c} and its perimeter is ${k * (a + b + c)} cm. Find its area.`, a: `${A * k * k} cm²` } : { q: `Find the area of a triangle with sides ${a * k} cm, ${b * k} cm and ${c * k} cm.`, a: `${A * k * k} cm²` };
  }),
  T('mean', 'Mean', [7, 9], 2, function mean(r, h): QA {
    const k = int(r, 5, 7), m = int(r, 8, 25), xs = Array.from({ length: k - 1 }, () => m + int(r, -5, 5)), last = m * k - xs.reduce((a, b) => a + b, 0);
    if (last < 1) return mean(r, h);
    return h ? { q: `The mean of ${xs.join(', ')} and x is ${m}. Find x.`, a: `x = ${last}` } : { q: `Find the mean of ${xs.join(', ')} and ${last}.`, a: String(m) };
  }),
  T('solids', 'Cylinders and cones', [9, 10], 3, (r, h) => {
    if (h) { const [R, H, L] = pick(r, CONES), area = `curved surface area = ${(22 * R * L) / 7} cm²`; if (r() < 0.5) return { q: `A cone has base radius ${R} cm and slant height ${L} cm. Find its height and curved surface area. (Use π = {22|7})`, a: `Height = ${H} cm, ${area}` }; return { q: `A cone has base radius ${R} cm and height ${H} cm. Find its slant height and curved surface area. (Use π = {22|7})`, a: `Slant height = ${L} cm, ${area}` }; }
    const R = int(r, 1, 4) * 7, H = int(r, 4, 30); return { q: `Find the volume of a cylinder with radius ${R} cm and height ${H} cm. (Use π = {22|7})`, a: `${(22 * R * R * H) / 7} cm³` };
  }),
  T('quadratic', 'Quadratic equations', [10], 3, (r, h) => {
    const a = h ? int(r, 2, 5) : 1, q = nz(r, -9, 9); let p = nz(r, -9, 9); while (gcd(a, p) > 1) p = nz(r, -9, 9);
    const one = fr(-p, a), two = n(-q);
    return { q: `Solve by factorisation: ${poly([a, a * q + p, p * q])} = 0`, a: one === two ? `x = ${one} (equal roots)` : `x = ${one} or x = ${two}` };
  }),
  T('pair', 'Pair of linear equations', [10], 3, (r, h) => {
    const x = nz(r, -6, 9), y = nz(r, -6, 9), m = h ? 7 : 3; let a = int(r, 1, m), b = nz(r, -m, m), c = int(r, 1, m), d = nz(r, -m, m); while (a * d === b * c) { a = int(r, 1, m); d = nz(r, -m, m); b = nz(r, -m, m); c = int(r, 1, m); }
    return { q: `Solve: ${linear(a, b)} = ${n(a * x + b * y)} and ${linear(c, d)} = ${n(c * x + d * y)}`, a: `x = ${n(x)}, y = ${n(y)}` };
  }),
  T('ap', 'Arithmetic progressions', [10], 2, (r, h) => {
    const a = nz(r, -10, 20), d = nz(r, -6, 9), k = int(r, 10, 40), s = [a, a + d, a + 2 * d].map(n).join(', ');
    return h ? { q: `Find the sum of the first ${k} terms of the AP ${s}, …`, a: n((k * (2 * a + (k - 1) * d)) / 2) } : { q: `Find term number ${k} of the AP ${s}, …`, a: n(a + (k - 1) * d) };
  }),
  T('coordinates', 'Coordinate geometry', [10], 2, (r, h) => {
    const [x, y] = [int(r, -8, 8), int(r, -8, 8)], pt = (a: number, b: number) => `(${n(a)}, ${n(b)})`;
    if (h) { const m = int(r, 1, 4); let k = int(r, 1, 5); while (gcd(m, k) > 1) k = int(r, 1, 5); const u = nz(r, -8, 8), v = nz(r, -8, 8); return { q: `Find the point that divides the line segment joining A${pt(x, y)} and B${pt(u, v)} internally in the ratio ${m} : ${k}.`, a: `(${fr(m * u + k * x, m + k)}, ${fr(m * v + k * y, m + k)})` }; }
    const dx = nz(r, -9, 9), dy = nz(r, -9, 9); return { q: `Find the distance between A${pt(x, y)} and B${pt(x + dx, y + dy)}.`, a: `${root(dx * dx + dy * dy)} units` };
  }),
  T('trig', 'Trigonometry', [10], 2, (r, h) => {
    if (!h) { const t = pick(r, TRIPLES), s = r() < 0.5, o = s ? t[0] : t[1], b = s ? t[1] : t[0], v = { sin: `{${o}|${t[2]}}`, cos: `{${b}|${t[2]}}`, tan: `{${o}|${b}}` }, f = pick(r, ['sin', 'cos', 'tan'] as const), [g, k] = (['sin', 'cos', 'tan'] as const).filter((x) => x !== f); return { q: `If ${f} A = ${v[f]} and A is acute, find ${g} A and ${k} A.`, a: `${g} A = ${v[g]}, ${k} A = ${v[k]}` }; }
    // Squares of the standard values, in twelfths, so the arithmetic stays exact.
    const V: Record<string, number> = { 'sin² 30°': 3, 'sin² 45°': 6, 'sin² 60°': 9, 'cos² 30°': 9, 'cos² 45°': 6, 'cos² 60°': 3, 'tan² 30°': 4, 'tan² 45°': 12, 'tan² 60°': 36 }, ks = Object.keys(V);
    const [p, q, s] = [pick(r, ks), pick(r, ks), pick(r, ks)], [a, b, c] = [int(r, 2, 6), int(r, 2, 6), int(r, 2, 6)];
    return { q: `Evaluate: ${a} ${p} + ${b} ${q} − ${c} ${s}`, a: fr(a * V[p] + b * V[q] - c * V[s], 12) };
  }),
  T('sector', 'Areas related to circles', [10], 3, (r, h) => {
    const R = int(r, 1, 10) * 7, t = pick(r, [30, 45, 60, 90, 120]);
    return h ? { q: `Find the perimeter of a sector of a circle with radius ${R} cm and angle ${t}°. (Use π = {22|7})`, a: `${fr(2 * 22 * R * t + 2 * R * 2520, 2520)} cm` } : { q: `Find the area of a sector of a circle with radius ${R} cm and angle ${t}°. (Use π = {22|7})`, a: `${fr(22 * R * R * t, 2520)} cm²` };
  }),
  T('probability', 'Probability', [9, 10], 2, (r, h) => {
    const [a, b, c] = [int(r, 2, 9), int(r, 2, 9), int(r, 2, 9)], t = a + b + c;
    return { q: `A bag has ${a} red, ${b} blue and ${c} green balls. One ball is drawn at random. Find the probability that it is ${h ? '(i) not red (ii) red or green' : '(i) red (ii) blue'}.`, a: h ? `(i) ${fr(b + c, t)} (ii) ${fr(a + c, t)}` : `(i) ${fr(a, t)} (ii) ${fr(b, t)}` };
  }),
];
export const topicOf = (id: string) => TOPICS.find((t) => t.id === id);
/** A question that is not already in the paper, or null when this kind has run out. */
export function question(topic: Topic, level: Level, marks: number, not: Item[], r: Rand = Math.random): Item | null {
  for (let i = 0; i < 400; i++) {
    const qa = topic.make(r, level === 'Hard');
    if (!not.some((x) => x.q === qa.q)) return { ...qa, id: crypto.randomUUID(), topic: topic.id, level, marks };
  }
  return null;
}
/** Shares the questions equally between the topics, keeping each topic together. */
export function createPaper(title: string, klass: string, topics: Topic[], level: Level, count: number): Paper {
  const items: Item[] = [];
  topics.forEach((t, k) => { for (let i = k; i < count; i += topics.length) { const q = question(t, level, t.marks, items); if (q) items.push(q); } });
  return { id: crypto.randomUUID(), at: Date.now(), title, klass, time: '', items };
}
/** The same paper with new numbers. Questions the teacher wrote stay as they are. */
export function anotherSet(p: Paper): Paper {
  const items: Item[] = [];
  for (const i of p.items) { const t = topicOf(i.topic); items.push((t && (question(t, i.level, i.marks, [...p.items, ...items]) ?? question(t, i.level, i.marks, items))) || { ...i, id: crypto.randomUUID() }); }
  const m = /^(.*), Set ([A-Y])$/.exec(p.title);
  return { ...p, id: crypto.randomUUID(), at: Date.now(), title: m ? `${m[1]}, Set ${String.fromCharCode(m[2].charCodeAt(0) + 1)}` : `${p.title}, Set B`, items };
}
export const totalMarks = (p: Paper) => p.items.reduce((s, i) => s + i.marks, 0);
/** Splits text into plain runs and fractions. */
export const runs = (s: string): (string | [string, string])[] => s.split(/(\{[^{}|]+\|[^{}|]+\})/).filter(Boolean).map((x) => { const m = /^\{([^|]+)\|([^|]+)\}$/.exec(x); return m ? [m[1], m[2]] : x; });
