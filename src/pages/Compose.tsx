import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { Check, Copy, MessageCircle, Pencil, Undo2 } from 'lucide-react';
import { Button, Choice, Field, Top } from '../components/ui';
import { OTHER, topicById, type Audience, type Format, type Tone } from '../lib/topics';
import { blanks, hideNames, showNames, type Names } from '../lib/private';
import { saveMessage, useStore } from '../lib/store';
import { write } from '../lib/write';

const AUDIENCES = ['Parents', 'One parent', 'Students', 'Principal', 'Staff'] as const satisfies readonly Audience[];
const FORMATS = ['WhatsApp', 'Notice', 'Letter'] as const satisfies readonly Format[];
const TONES = ['Formal', 'Warm', 'Firm'] as const satisfies readonly Tone[];
const CHANGES = [['Shorter', 'Make it shorter.'], ['More polite', 'Make it more polite and gentle.'], ['Firmer', 'Make it firmer, but still respectful.'], ['Simpler English', 'Use simpler English.']] as const;
const pretty = (type: string | undefined, v: string) => {
  if (type === 'date') return new Date(`${v}T12:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  if (type === 'time') return new Date(`2000-01-01T${v}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return v;
};

export default function Compose() {
  const params = useParams(), from = useLocation().state as { student?: string; klass?: string; vals?: Record<string, string> } | null, nav = useNavigate(), { settings, saved, rooms } = useStore();
  const [old] = useState(() => saved.find((m) => m.id === params.id));
  const topic = topicById(old?.topicId ?? params.topic), other = topic === OTHER;
  const [audience, setAudience] = useState<Audience>(old?.audience ?? topic.audience);
  const [format, setFormat] = useState<Format>(old?.format ?? topic.format);
  const [tone, setTone] = useState<Tone>(old?.tone ?? topic.tone);
  const [student, setStudent] = useState(old?.names.Student ?? from?.student ?? '');
  const [klass, setKlass] = useState(old?.names.Class ?? from?.klass ?? (settings.classes.length === 1 ? settings.classes[0] : ''));
  const [vals, setVals] = useState<Record<string, string>>(from?.vals ?? {});
  const [notes, setNotes] = useState('');
  const [text, setText] = useState(old?.text ?? '');
  const [before, setBefore] = useState<string[]>([]);
  const [change, setChange] = useState('');
  const [step, setStep] = useState<'form' | 'result'>(old ? 'result' : 'form');
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [copied, setCopied] = useState(false);
  const [msg] = useState(() => ({ id: old?.id ?? crypto.randomUUID(), at: old?.at ?? Date.now() }));
  const ctl = useRef<AbortController | null>(null);
  useEffect(() => () => ctl.current?.abort(), []);

  const names: Names = { Student: student, Class: klass, Teacher: settings.teacher, Designation: settings.designation, School: settings.school };
  const keep = (t: string) => saveMessage({ ...msg, topicId: topic.id, title: other ? t.trim().split('\n')[0].slice(0, 60) : topic.title, text: t, audience, format, tone, names: { Student: student, Class: klass } });

  async function run(body: Parameters<typeof write>[0], previous: string) {
    ctl.current?.abort();
    const c = (ctl.current = new AbortController());
    setBusy(true); setError(''); setStep('result'); setCopied(false); setText('');
    try {
      const done = showNames(await write(body, settings.code, (t) => setText(showNames(t, names)), c.signal), names);
      setText(done); keep(done); setChange('');
      if (previous) setBefore((b) => [...b, previous]);
    } catch (e) {
      if (c.signal.aborted) return;
      setError((e as Error).message); setText(previous);
      if (!previous) setStep('form');
    }
    setBusy(false);
  }
  function start() {
    const lines = topic.fields.filter((f) => vals[f.key]?.trim()).map((f) => `${f.label}: ${pretty(f.type, vals[f.key].trim())}`);
    if (notes.trim()) lines.push(`${other ? 'What to say' : 'Also mention'}: ${notes.trim()}`);
    if (student.trim()) lines.push('Student: [Student]');
    if (klass.trim()) lines.push('Class: [Class]');
    const sign = (['Teacher', 'Designation', 'School'] as const).filter((k) => names[k]?.trim()).map((k) => `[${k}]`);
    lines.push(`Sign-off lines: ${sign.join(', ') || '[Teacher]'}`);
    void run({ mode: 'write', audience, format, tone, topic: other ? 'As described in the details' : topic.title, details: hideNames(lines.join('\n'), names) }, '');
  }
  const revise = (instruction: string) => void run({ mode: 'revise', audience, format, tone, text: hideNames(text, names), instruction: hideNames(instruction, names) }, text);
  async function copy() {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setError('Could not copy. Press and hold the message to copy it.'); }
  }
  const todo = busy ? [] : blanks(text);

  if (params.id && !old) return <><Top title="Message" /><main className="mx-auto max-w-xl px-4 py-8">This message was deleted. <Link to="/" className="font-semibold text-board underline">Write a new one</Link></main></>;
  if (step === 'form') return (
    <>
      <Top title={other ? 'In your own words' : topic.title} />
      <form className="mx-auto max-w-xl space-y-5 px-4 pb-32 pt-5" onSubmit={(e) => { e.preventDefault(); start(); }}>
        {error && <p role="alert" className="rounded-xl border border-danger bg-surface px-4 py-3 text-danger">{error}{/Settings/.test(error) && <> <Link to="/settings" className="font-semibold underline">Open Settings</Link></>}</p>}
        {other && <Field label="What should it say?"><textarea className="input min-h-32" maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tell parents the maths exhibition is on Friday and children should bring their models" /></Field>}
        {(topic.student || (other && audience === 'One parent')) && <Field label="Student’s name"><input className="input" value={student} maxLength={80} autoComplete="off" onChange={(e) => setStudent(e.target.value)} /></Field>}
        {!['Principal', 'Staff'].includes(audience) && <Field label="Class"><input className="input" value={klass} maxLength={40} list="classes" autoComplete="off" placeholder="10 B" onChange={(e) => setKlass(e.target.value)} /></Field>}
        <datalist id="classes">{[...new Set([...settings.classes, ...rooms.map((r) => r.name)])].map((c) => <option key={c} value={c} />)}</datalist>
        {topic.fields.map((f) => <Field key={f.key} label={f.label}><input className="input" type={f.type ?? 'text'} maxLength={300} placeholder={f.hint} value={vals[f.key] ?? ''} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} /></Field>)}
        {!other && <Field label="Anything else to mention"><textarea className="input min-h-20" maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>}
        {other && <Choice label="Who is it for?" value={audience} options={AUDIENCES} onChange={setAudience} />}
        <Choice label="Send as" value={format} options={FORMATS} onChange={setFormat} />
        <Choice label="Tone" value={tone} options={TONES} onChange={setTone} />
        <p className="text-sm text-muted">Leave anything blank if you don’t need it. The names you enter for the student, yourself and the school stay on this phone.</p>
        <div className="safe-bottom fixed inset-x-0 bottom-0 border-t border-line bg-bg"><div className="mx-auto max-w-xl px-4 py-3"><Button kind="main" type="submit" className="w-full text-lg" disabled={other && !notes.trim()}>Write message</Button></div></div>
      </form>
    </>
  );
  return (
    <>
      <Top title={other ? 'Your message' : topic.title} />
      <main className="mx-auto max-w-xl px-4 pb-32 pt-5">
        {error && <p role="alert" className="mb-4 rounded-xl border border-danger bg-surface px-4 py-3 text-danger">{error}</p>}
        {todo.length > 0 && <p className="mb-3 rounded-xl bg-chalk px-4 py-3"><b>Fill in before sending:</b> {todo.join(', ')}</p>}
        <p role="status" className="mb-2 text-muted">{busy ? 'Writing…' : 'Tap the message to edit it. Check it before you send.'}</p>
        <textarea aria-label="Message" className="input min-h-64 !p-4" value={text} readOnly={busy} onChange={(e) => { setText(e.target.value); keep(e.target.value); }} />
        {!busy && text && (
          <section className="mt-6">
            <h2 className="mb-2 font-bold">Change it</h2>
            <div className="flex flex-wrap gap-2">
              {CHANGES.map(([l, i]) => <button key={l} type="button" onClick={() => revise(i)} className="min-h-11 rounded-full border border-line bg-surface px-4 active:bg-tint">{l}</button>)}
              {before.length > 0 && <button type="button" onClick={() => { const p = before[before.length - 1]; setText(p); keep(p); setBefore(before.slice(0, -1)); }} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-medium text-board"><Undo2 size={18} aria-hidden="true" />Undo</button>}
            </div>
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (change.trim()) revise(change.trim()); }}>
              <input className="input" aria-label="Ask for another change" placeholder="Or say what to change" maxLength={400} value={change} onChange={(e) => setChange(e.target.value)} />
              <Button type="submit" disabled={!change.trim()}>Change</Button>
            </form>
            {!old && <Button className="mt-4" onClick={() => setStep('form')}><Pencil size={18} aria-hidden="true" />Edit details</Button>}
          </section>
        )}
      </main>
      <div className="safe-bottom fixed inset-x-0 bottom-0 border-t border-line bg-bg"><div className="mx-auto flex max-w-xl gap-2 px-4 py-3">
        {busy ? <Button className="flex-1" onClick={() => { ctl.current?.abort(); setBusy(false); const p = before[before.length - 1]; if (old || p) { setText(p ?? old!.text); } else { setText(''); setStep('form'); } }}>Stop</Button>
          : <><Button className="flex-1" disabled={!text} onClick={() => void copy()}>{copied ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}{copied ? 'Copied' : 'Copy'}</Button>
            {text ? <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-board px-4 font-semibold text-white"><MessageCircle size={20} aria-hidden="true" />WhatsApp</a> : <Button className="flex-1" onClick={() => nav('/')}>Home</Button>}</>}
      </div></div>
    </>
  );
}
