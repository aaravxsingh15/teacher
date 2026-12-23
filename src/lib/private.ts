// Names never leave the phone: they are swapped for placeholders before a request and put back afterwards.
export type Names = Partial<Record<'Student' | 'Class' | 'Teacher' | 'Designation' | 'School', string>>;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function hideNames(text: string, names: Names): string {
  const pairs: [string, string][] = [];
  for (const key of ['School', 'Teacher', 'Student'] as const) {
    const full = names[key]?.trim().replace(/\s+/g, ' ');
    if (!full) continue;
    pairs.push([full, `[${key}]`]);
    // People also get called by one part of their name.
    if (key !== 'School') for (const part of full.split(' ')) if (part.replace(/\W/g, '').length > 2 && !/^(mrs|miss|prof|smt|shri)\.?$/i.test(part)) pairs.push([part, `[${key}]`]);
  }
  pairs.sort((a, b) => b[0].length - a[0].length);
  if (!pairs.length) return text;
  const by = new Map([...pairs].reverse().map(([n, p]) => [n.toLowerCase(), p]));
  // One pass, so a placeholder is never itself replaced. Existing placeholders match first and stay.
  const re = new RegExp(`\\[(?:Student|Class|Teacher|Designation|School)\\]|(?<![\\p{L}\\p{N}])(?:${pairs.map(([n]) => esc(n).replace(/ /g, '\\s+')).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  return text.replace(re, (m) => (m.startsWith('[') ? m : by.get(m.toLowerCase().replace(/\s+/g, ' ')) ?? m));
}
export function showNames(text: string, names: Names): string {
  return text.replace(/\[(Student|Class|Teacher|Designation|School)\]/g, (m, k: keyof Names) => names[k]?.trim() || m);
}
/** Blanks the teacher still has to fill in, such as [date]. */
export const blanks = (text: string) => [...new Set(text.match(/\[[^\]\n]{1,40}\]/g) ?? [])];
