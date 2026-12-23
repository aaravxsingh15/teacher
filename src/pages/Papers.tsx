import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { Button, Choice, Field, TabTop } from '../components/ui';
import { addPaper, useStore } from '../lib/store';
import { createPaper, TOPICS, totalMarks, type Level } from '../lib/paper';

const CLASSES = ['6', '7', '8', '9', '10'] as const, COUNTS = ['5', '10', '15', '20'] as const;
export default function Papers() {
  const { papers } = useStore(), nav = useNavigate();
  const [adding, setAdding] = useState(false), [title, setTitle] = useState(''), [klass, setKlass] = useState<(typeof CLASSES)[number]>('10');
  const [picked, setPicked] = useState<string[]>([]), [level, setLevel] = useState<Level>('Easy'), [count, setCount] = useState<(typeof COUNTS)[number]>('10');
  const topics = TOPICS.filter((t) => t.classes.includes(Number(klass))), chosen = topics.filter((t) => picked.includes(t.id));
  function add() {
    const p = createPaper(title.trim() || 'Maths worksheet', klass, chosen, level, Number(count));
    addPaper(p); void nav(`/papers/${p.id}`);
  }
  return (
    <><TabTop title="Maths papers" />
      <main className="mx-auto max-w-xl px-4 pb-28 pt-5">
        {papers.length > 0 && <ul className="mb-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {papers.map((p) => <li key={p.id}><Link to={`/papers/${p.id}`} className="flex min-h-16 items-center px-4 active:bg-tint"><span className="min-w-0 flex-1"><b className="block truncate">{p.title}</b><span className="text-muted">Class {p.klass}, {p.items.length} questions, {totalMarks(p)} marks</span></span><ChevronRight size={20} className="text-muted" aria-hidden="true" /></Link></li>)}
        </ul>}
        {papers.length > 0 && !adding ? <Button className="w-full" onClick={() => setAdding(true)}>Make a new paper</Button> : (
          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <div><h2 className="text-lg font-bold">Make a paper</h2><p className="text-muted">Pick the topics and get questions with an answer key.</p></div>
            <Field label="Title"><input className="input" maxLength={80} placeholder="Maths worksheet" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
            <Choice label="Class" value={klass} options={CLASSES} onChange={setKlass} />
            <fieldset><legend className="mb-1.5 font-medium">Topics</legend><div className="flex flex-wrap gap-2">
              {topics.map((t) => { const on = picked.includes(t.id); return <button key={t.id} type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== t.id) : [...picked, t.id])} className={`min-h-11 rounded-full border px-4 ${on ? 'border-board bg-board font-semibold text-white' : 'border-line bg-surface'}`}>{t.name}</button>; })}
            </div></fieldset>
            <Choice label="Level" value={level} options={['Easy', 'Hard']} onChange={setLevel} />
            <Choice label="Questions" value={count} options={COUNTS} onChange={setCount} />
            <Button kind="main" type="submit" className="w-full" disabled={!chosen.length}>{chosen.length ? 'Make paper' : 'Pick a topic first'}</Button>
          </form>
        )}
      </main></>
  );
}
