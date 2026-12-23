import { useState } from 'react';
import { ChevronLeft, ChevronRight, Delete } from 'lucide-react';
import { Button } from './ui';
import { setMark, setParts } from '../lib/store';
import { addUp } from '../lib/copies';
import { byRoll, type Room, type Test } from '../lib/marks';

const KEYS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 9, 10];
const nice = (n: number) => (n % 1 === 0.5 ? `${Math.floor(n) || ''}½` : String(n));
/** Adds up one paper question by question. The running list is saved, so a half-checked paper is not lost. */
export function AddUp({ room, test }: { room: Room; test: Test }) {
  const students = [...room.students].sort(byRoll);
  const [i, setI] = useState(() => Math.max(0, students.findIndex((s) => test.marks[s.id] === undefined)));
  const s = students[Math.min(i, students.length - 1)];
  if (!s) return <p className="text-muted">Add students to this class first.</p>;
  const mark = test.marks[s.id], saved = test.parts?.[s.id] ?? [];
  // A mark typed by hand later replaces the old question list.
  const parts = mark === undefined || mark === addUp(saved) ? saved : [];
  const total = addUp(parts), over = total > test.max, done = parts.length > 0 && mark === total;
  const change = (p: number[]) => setParts(room.id, test.id, s.id, p);
  const go = (n: number) => { setI(n); };
  const next = () => { const after = [...students.keys()].map((k) => (i + 1 + k) % students.length).find((k) => students[k].id !== s.id && test.marks[students[k].id] === undefined); go(after ?? Math.min(i + 1, students.length - 1)); };
  return (
    <>
      <div className="flex items-center gap-1">
        <button type="button" aria-label="Previous student" disabled={i === 0} onClick={() => go(i - 1)} className="grid h-12 w-12 place-items-center rounded-xl disabled:opacity-30"><ChevronLeft /></button>
        <h2 className="min-w-0 flex-1 text-center"><span className="block truncate text-lg font-bold">{s.name}</span><span className="text-sm text-muted">Roll {s.roll}</span></h2>
        <button type="button" aria-label="Next student" disabled={i >= students.length - 1} onClick={() => go(i + 1)} className="grid h-12 w-12 place-items-center rounded-xl disabled:opacity-30"><ChevronRight /></button>
      </div>
      <p role="status" className={`mt-2 text-center tabular-nums ${over ? 'text-danger' : ''}`}><b className="text-5xl">{total}</b><span className="text-xl text-muted"> / {test.max}</span></p>
      <p className={`mt-1 min-h-6 text-center ${over ? 'text-danger' : 'text-muted'}`}>{over ? `More than ${test.max}. Remove a question.` : done ? 'Saved' : parts.length === 0 && mark !== undefined ? `Already marked: ${mark === 'AB' ? 'absent' : mark}. Adding up replaces it.` : ''}</p>
      <ol className="mt-3 flex min-h-24 flex-wrap content-start gap-2 rounded-xl border border-line bg-surface p-3">
        {parts.length === 0 && <li className="text-muted">Tap the marks for each question, in order.</li>}
        {parts.map((p, k) => <li key={k} className="rounded-lg bg-tint px-2.5 py-1 tabular-nums"><span className="text-sm text-muted">Q{k + 1}</span> <b>{nice(p)}</b></li>)}
      </ol>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {KEYS.map((k) => <button key={k} type="button" aria-label={`Add ${k}`} disabled={parts.length >= 80} onClick={() => change([...parts, k])} className="h-14 rounded-xl border border-line bg-surface text-xl font-semibold active:bg-tint">{nice(k)}</button>)}
      </div>
      <div className="mt-3 flex gap-2">
        <Button aria-label="Remove last question" disabled={!parts.length} onClick={() => change(parts.slice(0, -1))}><Delete size={22} aria-hidden="true" />Undo</Button>
        <Button kind="main" className="flex-1" disabled={!parts.length || over} onClick={() => { setMark(room.id, test.id, s.id, total); next(); }}>Save and next</Button>
      </div>
    </>
  );
}
