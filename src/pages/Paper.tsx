import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { RefreshCw, X } from 'lucide-react';
import { Button, Choice, Field, Top } from '../components/ui';
import { Maths } from '../components/Maths';
import { addPaper, deletePaper, editPaper, useStore } from '../lib/store';
import { anotherSet, question, topicOf, TOPICS, totalMarks, type Item, type Level } from '../lib/paper';
import { paperCanShow, paperPdf } from '../lib/paperPdf';
import { fileName, saveFile } from '../lib/files';

export default function Paper() {
  const { paperId } = useParams(), { papers, settings } = useStore(), nav = useNavigate();
  const p = papers.find((x) => x.id === paperId);
  const [show, setShow] = useState<'Questions' | 'Answers'>('Questions'), [busy, setBusy] = useState(false), [note, setNote] = useState('');
  const [topic, setTopic] = useState(''), [level, setLevel] = useState<Level>('Easy'), [own, setOwn] = useState(''), [ownA, setOwnA] = useState(''), [ownM, setOwnM] = useState('2');
  if (!p) return <><Top title="Maths paper" /><main className="mx-auto max-w-xl px-4 py-8">This paper was deleted. <Link to="/papers" className="font-semibold text-board underline">See your papers</Link></main></>;
  const topics = TOPICS.filter((t) => t.classes.includes(Number(p.klass))), next = topicOf(topic) ?? topics[0];
  const items = (f: (x: Item[]) => Item[]) => { setNote(''); editPaper(p.id, (x) => ({ ...x, items: f(x.items) })); };
  const none = 'There are no more different questions of this kind.';
  function renew(i: Item) { const t = topicOf(i.topic), q = t && question(t, i.level, i.marks, p!.items); if (q) items((x) => x.map((o) => (o.id === i.id ? q : o))); else setNote(none); }
  function more() { const q = question(next, level, next.marks, p!.items); if (q) items((x) => [...x, q]); else setNote(none); }
  async function save(answers: boolean) {
    setNote('');
    if (!paperCanShow([settings.school, p!.title, p!.time, ...p!.items.flatMap((i) => [i.q, i.a])].join('\n'))) return setNote('The PDF can only show English letters and maths signs. Change the other letters, then try again.');
    setBusy(true);
    try { await saveFile(fileName(`${p!.title} ${answers ? 'answers' : 'paper'}`, 'pdf'), await paperPdf(p!, { school: settings.school }, answers)); } catch { setNote('Could not make the PDF. Please try again.'); }
    setBusy(false);
  }
  return (
    <><Top title={p.title} />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-4">
        <p className="mb-3 text-muted">Class {p.klass}, {p.items.length} {p.items.length === 1 ? 'question' : 'questions'}, <span role="status">{totalMarks(p)} marks</span></p>
        <div className="flex gap-2"><Button kind="main" className="flex-1" disabled={busy || !p.items.length} onClick={() => void save(false)}>Paper PDF</Button><Button className="flex-1" disabled={busy || !p.items.length} onClick={() => void save(true)}>Answer key PDF</Button></div>
        {note && <p role="alert" className="mt-3 text-danger">{note}</p>}
        <div className="my-4 flex rounded-xl bg-tint p-1">{(['Questions', 'Answers'] as const).map((s) => <button key={s} type="button" aria-pressed={s === show} onClick={() => setShow(s)} className={`min-h-11 flex-1 rounded-lg ${s === show ? 'bg-surface font-bold' : 'text-muted'}`}>{s}</button>)}</div>
        <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {p.items.map((i, k) => (
            <li key={i.id} className="flex gap-3 px-4 py-3"><b className="w-6 shrink-0 tabular-nums">{k + 1}.</b>
              <div className="min-w-0 flex-1">{show === 'Answers' ? <Maths>{i.a || 'Check by hand.'}</Maths> : <><Maths>{i.q}</Maths>
                <div className="mt-1 flex items-center">
                  <label className="flex items-center gap-1 text-muted"><select aria-label={`Marks for question ${k + 1}`} value={i.marks} onChange={(e) => items((x) => x.map((o) => (o.id === i.id ? { ...o, marks: Number(e.target.value) } : o)))} className="min-h-11 rounded-lg border border-line bg-surface px-2 text-ink">{[1, 2, 3, 4, 5, 6, 8, 10].map((m) => <option key={m}>{m}</option>)}</select>{i.marks === 1 ? 'mark' : 'marks'}</label>
                  <span className="flex-1" />
                  {topicOf(i.topic) && <button type="button" aria-label={`Change question ${k + 1}`} onClick={() => renew(i)} className="grid h-11 w-11 place-items-center rounded-lg text-board active:bg-tint"><RefreshCw size={20} /></button>}
                  <button type="button" aria-label={`Remove question ${k + 1}`} onClick={() => items((x) => x.filter((o) => o.id !== i.id))} className="grid h-11 w-11 place-items-center rounded-lg text-muted active:bg-tint"><X size={20} /></button>
                </div></>}
              </div>
            </li>))}
        </ol>
        <section className="mt-6 space-y-4"><h2 className="text-lg font-bold">Add a question</h2>
          <Field label="Topic"><select className="input" value={next.id} onChange={(e) => setTopic(e.target.value)}>{topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
          <Choice label="Level" value={level} options={['Easy', 'Hard']} onChange={setLevel} />
          <Button className="w-full" onClick={more}>Add this question</Button>
        </section>
        <form className="mt-8 space-y-4" onSubmit={(e) => { e.preventDefault(); items((x) => [...x, { id: crypto.randomUUID(), topic: 'own', level: 'Easy', marks: Number(ownM), q: own.trim(), a: ownA.trim() }]); setOwn(''); setOwnA(''); }}><h2 className="text-lg font-bold">Write your own</h2>
          <Field label="Question"><textarea className="input min-h-24" maxLength={1000} value={own} onChange={(e) => setOwn(e.target.value)} /></Field>
          <Field label="Answer (optional)"><input className="input" maxLength={500} value={ownA} onChange={(e) => setOwnA(e.target.value)} /></Field>
          <Choice label="Marks" value={ownM} options={['1', '2', '3', '4', '5']} onChange={setOwnM} />
          <Button className="w-full" type="submit" disabled={!own.trim()}>Add my question</Button>
        </form>
        <section className="mt-8 space-y-4"><h2 className="text-lg font-bold">Paper details</h2>
          <Field label="Title"><input className="input" maxLength={80} value={p.title} onChange={(e) => editPaper(p.id, (x) => ({ ...x, title: e.target.value }))} /></Field>
          <Field label="Time allowed"><input className="input" maxLength={30} placeholder="1 hour" value={p.time} onChange={(e) => editPaper(p.id, (x) => ({ ...x, time: e.target.value }))} /></Field>
          <p className="text-sm text-muted">{settings.school ? `${settings.school} is printed at the top.` : <>Add your school’s name in <Link to="/settings" className="font-semibold text-board underline">Settings</Link> to print it at the top.</>}</p>
        </section>
        <Button className="mt-8 w-full" disabled={!p.items.length} onClick={() => { const b = anotherSet(p); addPaper(b); void nav(`/papers/${b.id}`); }}>Make another set with new numbers</Button>
        <Button kind="danger" className="mt-3 w-full" onClick={() => { if (window.confirm(`Delete ${p.title}? This cannot be undone.`)) { void nav('/papers', { replace: true }); deletePaper(p.id); } }}>Delete this paper</Button>
      </main></>
  );
}
