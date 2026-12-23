import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ChevronRight, Trash2 } from 'lucide-react';
import { Button, Field, Top } from '../components/ui';
import { ResultList } from '../components/Results';
import { deleteRoom, editRoom, useStore } from '../lib/store';
import { progress } from '../lib/copies';
import { byRoll, parseStudents, summary, testResults, usedTests, type Room as R } from '../lib/marks';

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const TABS = ['Tests', 'Total', 'Copies', 'Students'] as const;
export default function Room() {
  const { roomId } = useParams(), { rooms } = useStore(), room = rooms.find((r) => r.id === roomId);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Tests');
  if (!room) return <><Top title="Class" /><main className="mx-auto max-w-xl px-4 py-8">This class was deleted. <Link to="/marks" className="font-semibold text-board underline">See your classes</Link></main></>;
  return (
    <><Top title={room.name} />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-4">
        <div className="mb-5 flex rounded-xl bg-tint p-1">{TABS.map((t) => <button key={t} type="button" aria-pressed={t === tab} onClick={() => setTab(t)} className={`min-h-11 flex-1 rounded-lg ${t === tab ? 'bg-surface font-bold' : 'text-muted'}`}>{t}</button>)}</div>
        {tab === 'Tests' && <Tests room={room} />}
        {tab === 'Total' && (usedTests(room).length ? <ResultList room={room} test={null} /> : <p className="text-muted">Enter marks for a test first. This page then adds up all tests and ranks the class.</p>)}
        {tab === 'Copies' && <CopyLists room={room} />}
        {tab === 'Students' && <Students room={room} />}
      </main></>
  );
}
function Tests({ room }: { room: R }) {
  const nav = useNavigate(), [adding, setAdding] = useState(false), [name, setName] = useState(''), [max, setMax] = useState(''), [date, setDate] = useState(today);
  const full = Number(max), ok = name.trim() && full > 0 && full <= 1000;
  function add() {
    const id = crypto.randomUUID();
    editRoom(room.id, (r) => ({ ...r, tests: [...r.tests, { id, name: name.trim(), max: full, date, marks: {} }] }));
    void nav(`/marks/${room.id}/${id}`);
  }
  return (
    <>
      {room.tests.length > 0 && <ul className="mb-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {[...room.tests].sort((a, b) => b.date.localeCompare(a.date)).map((t) => { const s = summary(testResults(room, t)); return (
          <li key={t.id}><Link to={`/marks/${room.id}/${t.id}`} className="flex min-h-16 items-center px-4 active:bg-tint"><span className="min-w-0 flex-1"><b className="block truncate">{t.name}</b><span className="text-muted">{s.left ? `${s.left} still to mark` : s.average === null ? 'All absent' : `Average ${s.average} out of ${t.max}`}</span></span><ChevronRight size={20} className="text-muted" aria-hidden="true" /></Link></li>); })}
      </ul>}
      {room.tests.length > 0 && !adding ? <Button className="w-full" onClick={() => setAdding(true)}>Add a test</Button> : (
        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <h2 className="text-lg font-bold">Add a test</h2>
          <Field label="Test name"><input className="input" maxLength={60} placeholder="Unit Test 1" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Maximum marks"><input className="input" inputMode="numeric" maxLength={4} placeholder="40" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ''))} /></Field>
          <Field label="Date"><input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          <Button kind="main" type="submit" className="w-full" disabled={!ok}>Enter marks</Button>
        </form>
      )}
    </>
  );
}
function CopyLists({ room }: { room: R }) {
  const nav = useNavigate(), [adding, setAdding] = useState(false), [name, setName] = useState(''), [due, setDue] = useState(today);
  function add() {
    const id = crypto.randomUUID();
    editRoom(room.id, (r) => ({ ...r, copies: [...r.copies, { id, name: name.trim(), due, at: {} }] }));
    void nav(`/marks/${room.id}/copies/${id}`);
  }
  return (
    <>
      {room.copies.length > 0 && <ul className="mb-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {[...room.copies].sort((a, b) => b.due.localeCompare(a.due)).map((c) => <li key={c.id}><Link to={`/marks/${room.id}/copies/${c.id}`} className="flex min-h-16 items-center px-4 active:bg-tint"><span className="min-w-0 flex-1"><b className="block truncate">{c.name}</b><span className="text-muted">{progress(room, c)}</span></span><ChevronRight size={20} className="text-muted" aria-hidden="true" /></Link></li>)}
      </ul>}
      {room.copies.length > 0 && !adding ? <Button className="w-full" onClick={() => setAdding(true)}>Collect more copies</Button> : (
        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <h2 className="text-lg font-bold">Collect copies</h2>
          <Field label="What are you collecting?"><input className="input" maxLength={60} placeholder="Homework copy, Chapter 4" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Submit by"><input className="input" type="date" required value={due} onChange={(e) => setDue(e.target.value)} /></Field>
          <Button kind="main" type="submit" className="w-full" disabled={!name.trim()}>Start</Button>
        </form>
      )}
    </>
  );
}
function Students({ room }: { room: R }) {
  const nav = useNavigate(), [list, setList] = useState(''), found = parseStudents(list, room.students);
  return (
    <>
      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {[...room.students].sort(byRoll).map((s) => (
          <li key={s.id} className="flex items-center gap-1 pl-2">
            <input aria-label={`Roll number of ${s.name}`} className="h-12 w-14 rounded-lg px-2 tabular-nums" inputMode="numeric" maxLength={6} defaultValue={s.roll} onBlur={(e) => { const n = Number(e.target.value); if (e.target.value.trim() && Number.isInteger(n) && n >= 0) editRoom(room.id, (r) => ({ ...r, students: r.students.map((x) => (x.id === s.id ? { ...x, roll: n } : x)) })); else e.target.value = String(s.roll); }} />
            <input aria-label={`Name of roll number ${s.roll}`} className="h-12 min-w-0 flex-1 rounded-lg px-2" maxLength={80} defaultValue={s.name} onBlur={(e) => { const v = e.target.value.trim(); if (v) editRoom(room.id, (r) => ({ ...r, students: r.students.map((x) => (x.id === s.id ? { ...x, name: v } : x)) })); else e.target.value = s.name; }} />
            <button type="button" aria-label={`Remove ${s.name}`} className="grid h-12 w-12 place-items-center text-muted" onClick={() => { if (window.confirm(`Remove ${s.name} and their marks from ${room.name}?`)) editRoom(room.id, (r) => ({ ...r, students: r.students.filter((x) => x.id !== s.id), tests: r.tests.map((t) => { const marks = { ...t.marks }; delete marks[s.id]; const parts = { ...t.parts }; delete parts[s.id]; return { ...t, marks, parts }; }), copies: r.copies.map((c) => { const at = { ...c.at }; delete at[s.id]; return { ...c, at }; }) })); }}><Trash2 size={20} /></button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted">Tap a name or roll number to correct it.</p>
      <form className="mt-6 space-y-3" onSubmit={(e) => { e.preventDefault(); editRoom(room.id, (r) => ({ ...r, students: [...r.students, ...found.map((s) => ({ ...s, id: crypto.randomUUID() }))] })); setList(''); }}>
        <Field label="Add more students"><textarea className="input min-h-20" maxLength={20000} placeholder="One on each line" value={list} onChange={(e) => setList(e.target.value)} /></Field>
        <Button type="submit" className="w-full" disabled={!found.length}>{found.length ? `Add ${found.length}` : 'Add'}</Button>
      </form>
      <Button kind="danger" className="mt-8 w-full" onClick={() => { if (window.confirm(`Delete ${room.name} with all its students and marks? This cannot be undone.`)) { deleteRoom(room.id); void nav('/marks', { replace: true }); } }}>Delete this class</Button>
    </>
  );
}
