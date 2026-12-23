import { useState } from 'react';
import { Link } from 'react-router';
import { MessageCircle } from 'lucide-react';
import { Button } from './ui';
import { useStore } from '../lib/store';
import { excel, fileName, pdf, pdfCanShow, saveFile } from '../lib/files';
import { byRoll, overallResults, PASS, sheetFor, showPct, summary, testResults, usedTests, type Room, type Test } from '../lib/marks';

export function ResultList({ room, test }: { room: Room; test: Test | null }) {
  const { settings } = useStore(), [order, setOrder] = useState<'rank' | 'roll'>('rank'), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const rs = test ? testResults(room, test) : overallResults(room), s = summary(rs);
  const list = [...rs].sort((a, b) => (order === 'rank' ? (a.rank ?? 1e9) - (b.rank ?? 1e9) : 0) || byRoll(a.student, b.student));
  const what = test ? test.name : usedTests(room).map((t) => t.name).join(', ');
  async function send(kind: 'xlsx' | 'pdf') {
    const sheet = sheetFor(room, test, settings);
    setError('');
    if (kind === 'pdf' && !pdfCanShow(sheet)) { setError('The PDF can only show English letters. Use Excel for this class.'); return; }
    setBusy(true);
    try { await saveFile(fileName(`${room.name} ${test?.name ?? 'all tests'}`, kind), await (kind === 'pdf' ? pdf(sheet) : excel(sheet))); } catch { setError('Could not make the file. Please try again.'); }
    setBusy(false);
  }
  return (
    <>
      {s.average !== null && <dl className="mb-4 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line text-center">
        {[['Average', s.average], ['Highest', s.highest], ['Passed', `${s.passed} of ${s.marked}`]].map(([k, v]) => <div key={k} className="flex flex-col-reverse bg-surface py-3"><dt className="text-sm text-muted">{k}</dt><dd className="text-xl font-bold tabular-nums">{v}</dd></div>)}
      </dl>}
      {(s.left > 0 || s.absent > 0) && <p className="mb-4 rounded-xl bg-chalk px-4 py-3">{[s.left > 0 && `${s.left} still to mark`, s.absent > 0 && `${s.absent} absent${test ? '' : ' for every test'}`].filter(Boolean).join(', ')}. Not included in the ranks or average.</p>}
      <div className="mb-4 flex gap-2"><Button className="flex-1" disabled={busy || !s.marked} onClick={() => void send('xlsx')}>Excel</Button><Button className="flex-1" disabled={busy || !s.marked} onClick={() => void send('pdf')}>PDF</Button></div>
      {error && <p role="alert" className="mb-4 rounded-xl border border-danger bg-surface px-4 py-3 text-danger">{error}</p>}
      <div className="mb-1 flex items-center justify-between"><h2 className="font-bold">Results</h2><button type="button" className="min-h-11 font-medium text-board underline" onClick={() => setOrder(order === 'rank' ? 'roll' : 'rank')}>{order === 'rank' ? 'Sort by roll number' : 'Sort by rank'}</button></div>
      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {list.map((r) => (
          <li key={r.student.id} className="flex min-h-16 items-center gap-3 pl-4">
            <span className="w-8 shrink-0 text-lg font-bold tabular-nums" aria-label={r.rank ? `Rank ${r.rank}` : 'No rank'}>{r.rank ?? '–'}</span>
            <span className="min-w-0 flex-1 py-2"><span className="block truncate font-medium">{r.student.name}</span><span className="text-sm text-muted">Roll {r.student.roll}{r.pct !== null && `, ${showPct(r.pct)}`}</span></span>
            <span className="text-right"><b className="block tabular-nums">{r.got === null ? 'Not marked' : r.got === 'AB' ? 'Absent' : `${r.got}/${r.max}`}</b>{r.grade && <span className={`text-sm ${r.pct! < PASS ? 'font-bold text-danger' : 'text-muted'}`}>Grade {r.grade}</span>}</span>
            {typeof r.got === 'number' ? <Link aria-label={`Message ${r.student.name}’s parent`} className="grid h-14 w-12 shrink-0 place-items-center text-board" to={`/write/${r.pct! >= 75 ? 'praise' : 'marks'}`}
              state={{ student: r.student.name, klass: room.name, vals: r.pct! >= 75 ? { for: `${r.got} out of ${r.max} in ${what}` } : { test: what, marks: `${r.got} out of ${r.max}` } }}><MessageCircle size={22} /></Link> : <span className="w-12 shrink-0" />}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">{test ? '' : 'Absent counts as 0 in the total. '}Grades use the CBSE scale, A1 to E, and nothing is rounded up. Pass is {PASS}%.</p>
    </>
  );
}
