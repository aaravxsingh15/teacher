import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { Button, Top } from '../components/ui';
import { editRoom, useStore } from '../lib/store';
import { leftAt, listFor, pendingText, STAGES, tickAll, toggle, type CopySet, type Stage } from '../lib/copies';

export default function Copies() {
  const { roomId, copyId } = useParams(), { rooms } = useStore(), nav = useNavigate();
  const room = rooms.find((r) => r.id === roomId), set = room?.copies.find((c) => c.id === copyId);
  // Open where the work is: collecting until something is in, then checking, then returning.
  const [stage, setStage] = useState<Stage>(() => (!room || !set ? 1 : leftAt(room, set, 2).length ? 2 : leftAt(room, set, 3).length ? 3 : 1));
  const [note, setNote] = useState('');
  if (!room || !set) return <><Top title="Copies" /><main className="mx-auto max-w-xl px-4 py-8">This list was deleted. <Link to="/marks" className="font-semibold text-board underline">See your classes</Link></main></>;
  const save = (f: (c: CopySet) => CopySet) => { setNote(''); editRoom(room.id, (r) => ({ ...r, copies: r.copies.map((c) => (c.id === set.id ? f(c) : c)) })); };
  const info = STAGES[stage - 1], list = listFor(room, set, stage), left = leftAt(room, set, stage);
  return (
    <><Top title={`${room.name}: ${set.name}`} />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-4">
        <div className="mb-4 flex rounded-xl bg-tint p-1">{STAGES.map((s) => { const n = leftAt(room, set, s.stage).length; return <button key={s.tab} type="button" aria-pressed={s.stage === stage} onClick={() => { setStage(s.stage); setNote(''); }} className={`min-h-11 flex-1 rounded-lg ${s.stage === stage ? 'bg-surface font-bold' : 'text-muted'}`}>{s.tab}{n > 0 && ` (${n})`}</button>; })}</div>
        {list.length === 0 ? <p className="text-muted">{stage === 2 ? 'No copies submitted yet. Tick them in Collect first.' : stage === 3 ? 'No copies checked yet. Tick them in Check first.' : 'Add students to this class first.'}</p> : <>
          <div className="mb-3 flex items-center justify-between gap-3"><p role="status" className="font-medium">{left.length ? `${left.length} ${info.left}` : info.all}</p>{left.length > 0 && <Button onClick={() => save((c) => tickAll(room, c, stage))}>Tick all</Button>}</div>
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {list.map((s) => { const now = set.at[s.id] ?? 0, on = now >= stage, further = now > stage; return (
              <li key={s.id} className="flex items-center">
                <button type="button" role="checkbox" aria-checked={on} aria-label={`${s.name}, ${info.done.toLowerCase()}`} disabled={further} onClick={() => save((c) => toggle(c, s.id, stage))} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-4 text-left active:bg-tint">
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 ${on ? 'border-board bg-board text-white' : 'border-[#9FB0A7]'} ${further ? 'opacity-50' : ''}`}>{on && <Check size={18} strokeWidth={3} aria-hidden="true" />}</span>
                  <span className="w-7 shrink-0 tabular-nums text-muted">{s.roll}</span><span className="min-w-0 flex-1 truncate">{s.name}</span>
                  {further && <span className="text-sm text-muted">{STAGES[now - 1].done}</span>}
                </button>
                {stage === 1 && !on && <Link aria-label={`Message ${s.name}’s parent`} to="/write/homework" state={{ student: s.name, klass: room.name, vals: { work: set.name, due: set.due } }} className="grid h-14 w-12 shrink-0 place-items-center text-board"><MessageCircle size={22} /></Link>}
              </li>); })}
          </ul>
          {stage === 1 && left.length > 0 && <section className="mt-6"><h2 className="mb-2 font-bold">List of who hasn’t submitted</h2><div className="flex gap-2">
            <Button className="flex-1" onClick={() => { navigator.clipboard.writeText(pendingText(room, set)).then(() => setNote('Copied'), () => setNote('Could not copy the list.')); }}><Copy size={20} aria-hidden="true" />Copy</Button>
            <a href={`https://wa.me/?text=${encodeURIComponent(pendingText(room, set))}`} target="_blank" rel="noreferrer" className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-board px-4 font-semibold text-white"><MessageCircle size={20} aria-hidden="true" />WhatsApp</a></div>
            {note && <p role="alert" className="mt-2 text-muted">{note}</p>}</section>}
        </>}
        <Button kind="danger" className="mt-8 w-full" onClick={() => { if (window.confirm(`Delete ${set.name}? This cannot be undone.`)) { editRoom(room.id, (r) => ({ ...r, copies: r.copies.filter((c) => c.id !== set.id) })); void nav(`/marks/${room.id}`, { replace: true }); } }}>Delete this list</Button>
      </main></>
  );
}
