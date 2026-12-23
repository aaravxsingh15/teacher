import { runs } from '../lib/paper';
/** Shows a question or answer, with {a|b} as a stacked fraction. */
export function Maths({ children }: { children: string }) {
  return <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{runs(children).map((r, i) => typeof r === 'string' ? r : (
    <span key={i} className="mx-0.5 inline-flex flex-col text-center align-middle text-[0.85em] leading-tight"><span className="border-b border-current px-0.5">{r[0]}</span><span className="sr-only"> over </span><span className="px-0.5">{r[1]}</span></span>
  ))}</span>;
}
