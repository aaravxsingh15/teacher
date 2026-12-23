import { Capacitor } from '@capacitor/core';
import type { Sheet } from './marks';

const toBase64 = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(b); });
/** In the app this opens the share sheet (WhatsApp, Drive, email). In a browser it downloads. */
export async function saveFile(name: string, blob: Blob) {
  if (Capacitor.isNativePlatform()) {
    const [{ Filesystem, Directory }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
    const { uri } = await Filesystem.writeFile({ path: name, data: await toBase64(blob), directory: Directory.Cache });
    try { await Share.share({ title: name, files: [uri] }); } catch (e) { if (!/cancel/i.test(String(e))) throw e; }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
export const fileName = (s: string, ext: string) => `${s.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'marks'}.${ext}`;

export async function excel(s: Sheet): Promise<Blob> {
  const { default: write } = await import('write-excel-file/universal-single-thread');
  const bold = (value: string) => ({ value, type: String, fontWeight: 'bold' as const });
  const data = [
    [bold(s.title)], [{ value: s.about, type: String }], [],
    s.head.map((h) => ({ ...bold(h), backgroundColor: '#E3EDE7' as const, wrap: true })),
    ...s.rows.map((r) => r.map((v) => (v === null ? null : typeof v === 'number' ? { value: v, type: Number } : { value: v, type: String }))),
    [], [{ value: s.foot, type: String }],
  ];
  return write(data, { sheet: 'Marks', columns: s.head.map((_, i) => ({ width: i === 1 ? 28 : 11 })) }).toBlob();
}
/** The PDF fonts cover English letters only. */
export const pdfCanShow = (s: Sheet) => !/[^\u0000-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D]/.test(JSON.stringify([s.title, s.about, s.head, s.rows]));
export async function pdf(s: Sheet): Promise<Blob> {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF({ orientation: s.head.length > 8 ? 'landscape' : 'portrait' }), w = doc.internal.pageSize.getWidth() - 28;
  doc.setFontSize(16).text(s.title, 14, 18, { maxWidth: w });
  doc.setFontSize(10).setTextColor(85).text(s.about, 14, 25, { maxWidth: w });
  autoTable(doc, { startY: 34, head: [s.head], body: s.rows.map((r) => r.map((v) => v ?? '')), theme: 'grid', styles: { fontSize: 10, cellPadding: 1.8, textColor: 20 }, headStyles: { fillColor: [28, 75, 58], textColor: 255 }, columnStyles: { 1: { minCellWidth: 40 } } });
  const y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8, room = doc.internal.pageSize.getHeight() - 14;
  if (y > room) doc.addPage();
  doc.setTextColor(20).text(s.foot, 14, y > room ? 18 : y, { maxWidth: w });
  return doc.output('blob');
}
