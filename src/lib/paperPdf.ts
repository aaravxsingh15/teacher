import type { jsPDF as Doc } from 'jspdf';
import { runs, totalMarks, type Paper } from './paper';
type Head = { school: string };
/** Letters and maths signs in the font made for papers (src/assets/paper.ttf). */
export const paperCanShow = (s: string) => !/[^\n\u0020-\u007E\u00A0-\u00FF–—‘’“”•…√πθαβ⁰⁴-⁹⁻ⁿ−¼-¾₹≤≥≠≈∠△∞∥⊥₁₂₃→]/u.test(s);
const PT = 0.3528; // millimetres in a point
/** Writes text with stacked fractions, wrapping at `w`. Returns the height used. With draw off it only measures. */
function write(doc: Doc, text: string, x: number, y: number, w: number, size: number, draw: boolean) {
  const small = size * 0.78, line = size * PT * 1.5, tall = size * PT * 2.5;
  const wide = (s: string, z: number) => { doc.setFontSize(z); return doc.getTextWidth(s); };
  let top = y;
  for (const para of text.split('\n')) {
    // A word can hold a fraction with text around it, such as "({3|4})²", and must stay on one line.
    const words: { parts: ReturnType<typeof runs>; w: number }[] = [];
    let cur: ReturnType<typeof runs> = [];
    const end = () => { if (cur.length) words.push({ parts: cur, w: cur.reduce((s, p) => s + (typeof p === 'string' ? wide(p, size) : Math.max(wide(p[0], small), wide(p[1], small)) + 1.6), 0) }); cur = []; };
    for (const r of runs(para)) {
      if (typeof r !== 'string') { cur.push(r); continue; }
      r.split(/( )/).forEach((s) => { if (s === ' ') end(); else if (s) { let rest = s; while (wide(rest, size) > w) { let k = rest.length; while (k > 1 && wide(rest.slice(0, k), size) > w) k--; end(); cur.push(rest.slice(0, k)); end(); rest = rest.slice(k); } cur.push(rest); } });
    }
    end();
    const gap = wide(' ', size), lines: (typeof words)[] = [[]]; let used = 0;
    for (const word of words) { if (used && used + gap + word.w > w) { lines.push([]); used = 0; } used += (used ? gap : 0) + word.w; lines[lines.length - 1].push(word); }
    for (const l of lines) {
      const h = l.some((t) => t.parts.some((p) => typeof p !== 'string')) ? tall : line, base = top + h / 2 + size * PT * 0.34;
      if (draw) {
        let cx = x;
        for (const t of l) {
          for (const p of t.parts) {
            if (typeof p === 'string') { doc.setFontSize(size).text(p, cx, base); cx += doc.getTextWidth(p); continue; }
            const a = wide(p[0], small), b = wide(p[1], small), fw = Math.max(a, b) + 0.8, bar = base - size * PT * 0.3;
            doc.text(p[0], cx + 0.4 + (fw - a) / 2, bar - 0.9).text(p[1], cx + 0.4 + (fw - b) / 2, bar + small * PT * 0.86 + 0.3);
            doc.setLineWidth(0.25).line(cx + 0.4, bar, cx + 0.4 + fw, bar); cx += fw + 0.8;
          }
          cx += gap;
        }
      }
      top += h;
    }
  }
  return top - y;
}
export async function paperPdf(p: Paper, { school }: Head, answers: boolean): Promise<Blob> {
  const [{ jsPDF }, a, b] = await Promise.all([import('jspdf'), import('../assets/paper.ttf?inline'), import('../assets/paper-bold.ttf?inline')]);
  const doc = new jsPDF();
  for (const [f, style] of [[a, 'normal'], [b, 'bold']] as const) { doc.addFileToVFS(`${style}.ttf`, f.default.slice(f.default.indexOf(',') + 1)); doc.addFont(`${style}.ttf`, 'paper', style); }
  const L = 18, R = 192, MID = 105, BOTTOM = 280, bold = () => doc.setFont('paper', 'bold'), plain = () => doc.setFont('paper', 'normal');
  let y = 18;
  const centre = (s: string, size: number) => { doc.setFontSize(size); for (const l of doc.splitTextToSize(s, R - L) as string[]) { doc.text(l, MID, y, { align: 'center' }); y += size * PT * 1.45; } };
  bold(); if (school) centre(school, 15);
  centre(answers ? `${p.title}: Answer key` : p.title, 13); plain();
  y += 2; doc.setFontSize(10.5).text(`Class: ${p.klass}`, L, y);
  if (!answers && p.time) doc.text(`Time: ${p.time}`, MID, y, { align: 'center' });
  doc.text(`Maximum marks: ${totalMarks(p)}`, R, y, { align: 'right' });
  if (!answers) { y += 9; doc.text('Name:', L, y).text('Roll no.:', 140, y).setLineWidth(0.2).line(L + 13, y + 0.8, 134, y + 0.8).line(158, y + 0.8, R, y + 0.8); }
  y += 5; doc.setLineWidth(0.4).line(L, y, R, y); y += 5;
  p.items.forEach((i, k) => {
    const text = answers ? i.a || 'Check by hand.' : i.q, w = R - L - 10 - (answers ? 0 : 14), h = write(doc, text, L + 10, y, w, 11, false);
    if (y + h > BOTTOM && y > 40) { doc.addPage(); y = 18; }
    // Number and marks sit level with the first line, wherever its text baseline falls.
    const first = write(doc, text.split('\n')[0], L + 10, y, 1e6, 11, false), base = y + first / 2 + 11 * PT * 0.34;
    write(doc, text, L + 10, y, w, 11, true);
    doc.setFontSize(11); bold(); doc.text(`${k + 1}.`, L, base); plain();
    if (!answers) doc.text(`[${i.marks}]`, R, base, { align: 'right' });
    y += h + (answers ? 2 : 4.5);
  });
  const pages = doc.getNumberOfPages();
  if (pages > 1) for (let n = 1; n <= pages; n++) { doc.setPage(n).setFontSize(9).text(`Page ${n} of ${pages}`, MID, 290, { align: 'center' }); }
  return doc.output('blob');
}
