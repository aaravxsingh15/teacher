import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button, Field, Top } from '../components/ui';
import { AddUp } from '../components/AddUp';
import { ResultList } from '../components/Results';
import { editRoom, setMark, useStore } from '../lib/store';
import { byRoll, parseMark, summary, testResults, type Mark, type Student, type Test as T } from '../lib/marks';

const TABS = ['Enter marks', 'Add up', 'Results'] as const;
export default function Test() {
  const { roomId, testId } = useParams(), { rooms } = useStore(), nav = useNavigate();
  const room = rooms.find((r) => r.id === roomId), test = room?.tests.find((t) => t.id === testId);
  const [tab, setTab] = useState<(typeof TABS)[number]>(() => (room && test && !summary(testResults(room, test)).left ? 'Results' : 'Enter marks'));
  const list = useRef<HTMLUListElement>(null);
  if (!room || !test) return <><Top title="Test" /><main className="mx-auto max-w-xl px-4 py-8">This test was deleted. <Link to="/marks" className="font-semibold text-board underline">See your classes</Link></main></>;
  const s = summary(testResults(room, test));
  const next = (el: HTMLInputElement) => { const all = [...(list.current?.querySelectorAll<HTMLInputElement>('input') ?? [])]; const n = all[all.indexOf(el) + 1]; if (n) { n.focus(); n.select(); n.scrollIntoView({ block: 'center' }); } else el.blur(); };
  return (
    <><Top title={`${room.name}: ${test.name}`} />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-4">
        <div className="mb-4 flex rounded-xl bg-tint p-1">{TABS.map((t) => <button key={t} type="button" aria-pressed={t === tab} onClick={() => setTab(t)} className={`min-h-11 flex-1 rounded-lg ${t === tab ? 'bg-surface font-bold' : 'text-muted'}`}>{t}</button>)}</div>
        {tab === 'Results' ? <ResultList room={room} test={test} /> : tab === 'Add up' ? <AddUp room={room} test={test} /> : <>
          <p role="status" className="mb-2 text-muted">Out of {test.max}. {s.left ? `${s.left} still to mark.` : 'Everyone is marked.'} Saves as you type.</p>
          <ul ref={list} className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {[...room.students].sort(byRoll).map((st) => <Row key={`${st.id}-${test.max}`} student={st} test={test} save={(m) => setMark(room.id, test.id, st.id, m)} next={next} />)}
          </ul>
          <Edit key={test.id} test={test} save={(c) => editRoom(room.id, (r) => ({ ...r, tests: r.tests.map((t) => (t.id === test.id ? { ...t, ...c } : t)) }))} />
          <Button kind="danger" className="mt-4 w-full" onClick={() => { if (window.confirm(`Delete ${test.name} and its marks? This cannot be undone.`)) { editRoom(room.id, (r) => ({ ...r, tests: r.tests.filter((t) => t.id !== test.id) })); void nav(`/marks/${room.id}`, { replace: true }); } }}>Delete this test</Button>
        </>}
      </main></>
  );
}
function Row({ student, test, save, next }: { student: Student; test: T; save: (m: Mark | null) => void; next: (el: HTMLInputElement) => void }) {
  const mark = test.marks[student.id], absent = mark === 'AB';
  const [raw, setRaw] = useState(typeof mark === 'number' ? String(mark) : ''), bad = !absent && parseMark(raw, test.max) === undefined;
  return (
    <li className="px-4 py-2">
      <div className="flex items-center gap-2">
        <span className="w-8 shrink-0 tabular-nums text-muted">{student.roll}</span>
        <span className="min-w-0 flex-1 truncate">{student.name}</span>
        <input aria-label={`Marks for ${student.name}`} aria-invalid={bad} inputMode="decimal" enterKeyHint="next" autoComplete="off" maxLength={6} placeholder={absent ? 'AB' : ''} value={absent ? '' : raw}
          className={`input !w-20 text-center text-lg font-semibold tabular-nums ${bad ? '!border-danger text-danger' : ''}`}
          onChange={(e) => { const v = e.target.value; if (absent && /^[a-z]+$/i.test(v)) return; /* the rest of "absent" */ const m = parseMark(v, test.max); setRaw(m === 'AB' ? '' : v); save(m ?? null); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); next(e.currentTarget); } }} />
        <button type="button" aria-pressed={absent} aria-label={`${student.name} was absent`} onClick={() => { setRaw(''); save(absent ? null : 'AB'); }} className={`h-12 w-12 rounded-xl border font-semibold ${absent ? 'border-board bg-board text-white' : 'border-line text-muted'}`}>AB</button>
      </div>
      {bad && <p role="alert" className="mt-1 text-right text-sm text-danger">Not saved. Enter 0 to {test.max}.</p>}
    </li>
  );
}
function Edit({ test, save }: { test: T; save: (c: Partial<T>) => void }) {
  const [open, setOpen] = useState(false), [name, setName] = useState(test.name), [max, setMax] = useState(String(test.max)), [date, setDate] = useState(test.date);
  const top = Math.max(0, ...Object.values(test.marks).filter((m) => m !== 'AB')), n = Number(max), low = n < top;
  if (!open) return <Button className="mt-6 w-full" onClick={() => setOpen(true)}>Edit test details</Button>;
  return (
    <form className="mt-6 space-y-4 rounded-xl border border-line p-4" onSubmit={(e) => { e.preventDefault(); save({ name: name.trim(), max: n, date }); setOpen(false); }}>
      <Field label="Test name"><input className="input" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Maximum marks"><input className="input" inputMode="numeric" maxLength={4} value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ''))} /></Field>
      {low && <p role="alert" className="text-danger">A student already has {top}. The maximum can’t be lower.</p>}
      <Field label="Date"><input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      <Button kind="main" type="submit" className="w-full" disabled={!name.trim() || !(n > 0 && n <= 1000) || low}>Save changes</Button>
    </form>
  );
}
