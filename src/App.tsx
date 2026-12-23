import { useEffect } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router';
import { ClipboardList, Clock, FileText, PenLine, Settings as Cog } from 'lucide-react';
import { useStore } from './lib/store';
import Home from './pages/Home';
import Compose from './pages/Compose';
import Saved from './pages/Saved';
import Settings from './pages/Settings';
import Marks from './pages/Marks';
import Room from './pages/Room';
import Test from './pages/Test';
import Copies from './pages/Copies';
import Papers from './pages/Papers';
import Paper from './pages/Paper';
import Download from './pages/Download';

const TABS = [['/', 'Write', PenLine], ['/marks', 'Classes', ClipboardList], ['/papers', 'Papers', FileText], ['/saved', 'Saved', Clock], ['/settings', 'Settings', Cog]] as const;
export default function App() {
  const { settings, failed } = useStore(), { pathname } = useLocation();
  useEffect(() => { document.documentElement.classList.toggle('big', settings.bigText); }, [settings.bigText]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      {failed && <p role="alert" className="bg-danger px-4 py-3 text-white">This phone could not save your last change. Free up some storage, then make the change again.</p>}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/write/:topic" element={<Compose key={pathname} />} />
        <Route path="/message/:id" element={<Compose key={pathname} />} />
        <Route path="/marks" element={<Marks />} />
        <Route path="/marks/:roomId" element={<Room key={pathname} />} />
        <Route path="/marks/:roomId/copies/:copyId" element={<Copies key={pathname} />} />
        <Route path="/marks/:roomId/:testId" element={<Test key={pathname} />} />
        <Route path="/papers" element={<Papers />} />
        <Route path="/papers/:paperId" element={<Paper key={pathname} />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/download" element={<Download />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {TABS.some(([to]) => to === pathname) && (
        <nav className="safe-bottom fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface">
          <div className="mx-auto flex max-w-xl">
            {TABS.map(([to, label, Icon]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 text-sm ${isActive ? 'font-bold text-board' : 'text-muted'}`}><Icon size={22} aria-hidden="true" />{label}</NavLink>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
