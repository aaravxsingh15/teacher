import { useState } from 'react';
import { Link } from 'react-router';
import { Trash2 } from 'lucide-react';
import { TabTop } from '../components/ui';
import { deleteMessage, useStore } from '../lib/store';
export default function Saved() {
  const { saved } = useStore(), [q, setQ] = useState(''), [ask, setAsk] = useState('');
  const list = saved.filter((m) => `${m.title} ${m.text}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <><TabTop title="Saved messages" /><main className="mx-auto max-w-xl px-4 pb-28 pt-5">
      {saved.length === 0 ? <p className="text-muted">Every message you write is kept here, on this phone, so you can use it again.</p> : <>
        <input className="input mb-4" type="search" aria-label="Search saved messages" placeholder="Search by name or word" value={q} onChange={(e) => setQ(e.target.value)} />
        {list.length === 0 && <p className="text-muted">Nothing matches “{q}”.</p>}
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {list.map((m) => (
            <li key={m.id} className="flex items-stretch">
              <Link to={`/message/${m.id}`} className="min-w-0 flex-1 px-4 py-3"><span className="flex justify-between gap-2"><b className="truncate">{m.title}{m.names.Student && `: ${m.names.Student}`}</b><span className="shrink-0 text-sm text-muted">{new Date(m.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span></span><span className="mt-0.5 line-clamp-2 text-muted">{m.text}</span></Link>
              {ask === m.id ? <button type="button" autoFocus onBlur={() => setAsk('')} onClick={() => deleteMessage(m.id)} className="px-4 font-semibold text-danger">Delete</button>
                : <button type="button" aria-label={`Delete ${m.title}`} onClick={() => setAsk(m.id)} className="grid w-12 place-items-center text-muted"><Trash2 size={20} /></button>}
            </li>
          ))}
        </ul></>}
    </main></>
  );
}
