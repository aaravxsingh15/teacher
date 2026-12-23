import { useSyncExternalStore } from 'react';
import type { Audience, Format, Tone } from './topics';
import type { Names } from './private';
export type Settings = { teacher: string; designation: string; school: string; classes: string[]; code: string; bigText: boolean };
export type Saved = { id: string; at: number; topicId: string; title: string; text: string; audience: Audience; format: Format; tone: Tone; names: Names };
type State = { settings: Settings; saved: Saved[] };
const KEY = 'chalkdesk';
const EMPTY: State = { settings: { teacher: '', designation: '', school: '', classes: [], code: '', bigText: false }, saved: [] };
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<State> | null;
    return { settings: { ...EMPTY.settings, ...s?.settings }, saved: Array.isArray(s?.saved) ? s.saved : [] };
  } catch { return EMPTY; }
}
let state = load();
const subs = new Set<() => void>();
function set(next: State) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked: keep working in memory */ }
  subs.forEach((f) => f());
}
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
export const saveSettings = (s: Partial<Settings>) => set({ ...state, settings: { ...state.settings, ...s } });
export const saveMessage = (m: Saved) => set({ ...state, saved: [m, ...state.saved.filter((x) => x.id !== m.id)].slice(0, 300) });
export const deleteMessage = (id: string) => set({ ...state, saved: state.saved.filter((x) => x.id !== id) });
