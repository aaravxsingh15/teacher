import { Link } from 'react-router';
import { ChevronRight, PenLine } from 'lucide-react';
import { TOPICS } from '../lib/topics';
import { useStore } from '../lib/store';

const GROUPS = [['Parents', 'To parents'], ['Students', 'For students'], ['School', 'To school']] as const;
export default function Home() {
  const { settings } = useStore();
  const ready = settings.teacher && settings.code;
  return (
    <>
      <header className="safe-top on-board bg-board text-white">
        <div className="mx-auto max-w-xl px-4 pb-6 pt-6">
          <p className="font-medium text-white/80">ChalkDesk</p>
          <h1 className="mt-1 text-3xl font-bold leading-tight">What do you need to write?</h1>
          <Link to="/write/other" className="mt-5 flex min-h-14 items-center gap-3 rounded-xl bg-white px-4 text-muted"><PenLine size={20} className="text-board" aria-hidden="true" />Describe it in your own words</Link>
        </div>
      </header>
      <main className="mx-auto max-w-xl px-4 pb-28 pt-5">
        {!ready && <Link to="/settings" className="mb-6 flex items-center gap-3 rounded-xl bg-chalk px-4 py-3"><span className="flex-1"><b className="block">Set up once</b>Add your name, school and access code.</span><ChevronRight aria-hidden="true" /></Link>}
        {GROUPS.map(([g, title]) => (
          <section key={g} className="mb-7">
            <h2 className="mb-2 text-lg font-bold">{title}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {TOPICS.filter((t) => t.group === g).map((t) => <li key={t.id}><Link to={`/write/${t.id}`} className="flex min-h-14 items-center px-4 active:bg-tint"><span className="flex-1">{t.title}</span><ChevronRight size={20} className="text-muted" aria-hidden="true" /></Link></li>)}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
