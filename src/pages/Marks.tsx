import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { Button, Field, TabTop } from '../components/ui';
import { addRoom, useStore } from '../lib/store';
import { parseStudents, repeatedRolls } from '../lib/marks';

export default function Marks() {
  const { rooms, settings } = useStore(), nav = useNavigate();
  const [adding, setAdding] = useState(false), [name, setName] = useState(''), [list, setList] = useState('');
  const found = parseStudents(list), twice = repeatedRolls(found), open = adding || rooms.length === 0;
  function add() {
    const id = crypto.randomUUID();
    addRoom({ id, name: name.trim(), tests: [], copies: [], students: found.map((s) => ({ ...s, id: crypto.randomUUID() })) });
    void nav(`/marks/${id}`);
  }
  return (
    <><TabTop title="Classes" />
      <main className="mx-auto max-w-xl px-4 pb-28 pt-5">
        {rooms.length > 0 && <ul className="mb-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {rooms.map((r) => <li key={r.id}><Link to={`/marks/${r.id}`} className="flex min-h-16 items-center px-4 active:bg-tint"><span className="flex-1"><b className="block">{r.name}</b><span className="text-muted">{r.students.length} students, {r.tests.length} {r.tests.length === 1 ? 'test' : 'tests'}</span></span><ChevronRight size={20} className="text-muted" aria-hidden="true" /></Link></li>)}
        </ul>}
        {!open ? <Button className="w-full" onClick={() => setAdding(true)}>Add a class</Button> : (
          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <h2 className="text-lg font-bold">Add a class</h2>
            <Field label="Class name"><input className="input" required maxLength={40} list="classes" autoComplete="off" placeholder="10 B" value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <datalist id="classes">{settings.classes.map((c) => <option key={c} value={c} />)}</datalist>
            <Field label="Students"><textarea className="input min-h-48" maxLength={20000} value={list} onChange={(e) => setList(e.target.value)} placeholder={'1 Aarav Gupta\n2 Diya Nair\n3 Kabir Khan'} /></Field>
            <p className="text-sm text-muted">One student on each line, with or without a roll number. You can paste the list from WhatsApp or Excel.</p>
            {found.length > 0 && <p role="status" className="rounded-xl bg-tint px-4 py-3"><b>{found.length} {found.length === 1 ? 'student' : 'students'}:</b> {found.slice(0, 3).map((s) => `${s.roll} ${s.name}`).join(', ')}{found.length > 3 && ' …'}{twice.length > 0 && <span className="mt-1 block text-danger">Roll number {twice.join(', ')} is used more than once.</span>}</p>}
            <div className="flex gap-2">{rooms.length > 0 && <Button className="flex-1" onClick={() => setAdding(false)}>Cancel</Button>}<Button kind="main" type="submit" className="flex-1" disabled={!name.trim() || !found.length}>Save class</Button></div>
          </form>
        )}
      </main></>
  );
}
