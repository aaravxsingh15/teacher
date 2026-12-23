import { useEffect } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router';
import { Clock, PenLine, Settings as Cog } from 'lucide-react';
import { useStore } from './lib/store';
import Home from './pages/Home';
import Compose from './pages/Compose';
import Saved from './pages/Saved';
import Settings from './pages/Settings';
import Download from './pages/Download';

const TABS = [['/', 'Write', PenLine], ['/saved', 'Saved', Clock], ['/settings', 'Settings', Cog]] as const;
export default function App() {
  const { settings } = useStore(), { pathname } = useLocation();
  useEffect(() => { document.documentElement.classList.toggle('big', settings.bigText); }, [settings.bigText]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/write/:topic" element={<Compose key={pathname} />} />
        <Route path="/message/:id" element={<Compose key={pathname} />} />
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
