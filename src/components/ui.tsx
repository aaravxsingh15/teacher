import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';

export function Button({ kind = 'plain', className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'main' | 'plain' | 'danger' }) {
  const k = { main: 'bg-board text-white font-semibold', plain: 'bg-surface border border-line font-medium', danger: 'text-danger font-medium' }[kind];
  return <button type="button" {...p} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 active:opacity-80 disabled:opacity-50 ${k} ${className}`} />;
}
export function Top({ title }: { title: string }) {
  const nav = useNavigate();
  return (
    <header className="safe-top on-board sticky top-0 z-10 bg-board text-white">
      <div className="mx-auto flex h-14 max-w-xl items-center gap-1 px-2">
        <button type="button" aria-label="Back" onClick={() => (window.history.state?.idx > 0 ? nav(-1) : nav('/'))} className="grid h-12 w-12 place-items-center rounded-xl"><ArrowLeft size={24} /></button>
        <h1 className="truncate text-lg font-bold">{title}</h1>
      </div>
    </header>
  );
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1 block font-medium">{label}</span>{children}</label>;
}
export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)} className={`min-h-11 rounded-full border px-4 ${o === value ? 'border-board bg-board font-semibold text-white' : 'border-line bg-surface'}`}>{o}</button>)}
      </div>
    </fieldset>
  );
}
export function TabTop({ title }: { title: string }) {
  return <header className="safe-top bg-board text-white"><h1 className="mx-auto max-w-xl px-4 pb-4 pt-5 text-2xl font-bold">{title}</h1></header>;
}
