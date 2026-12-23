import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import type { Mark, Room } from './marks';
import type { Paper } from './paper';
import type { Audience, Format, Tone } from './topics';
import type { Names } from './private';
export type Settings = { teacher: string; designation: string; school: string; classes: string[]; code: string; bigText: boolean };
export type Saved = { id: string; at: number; topicId: string; title: string; text: string; audience: Audience; format: Format; tone: Tone; names: Names };
type State = { settings: Settings; saved: Saved[]; rooms: Room[]; papers: Paper[]; failed?: boolean };
const KEY = 'chalkdesk';
const EMPTY: State = { settings: { teacher: '', designation: '', school: '', classes: [], code: '', bigText: false }, saved: [], rooms: [], papers: [] };
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<State> | null;
    return { settings: { ...EMPTY.settings, ...s?.settings }, saved: Array.isArray(s?.saved) ? s.saved : [], rooms: Array.isArray(s?.rooms) ? s.rooms.map((r) => ({ ...r, copies: r.copies ?? [] })) : [], papers: Array.isArray(s?.papers) ? s.papers : [] };
  } catch { return EMPTY; }
}
let state = load();
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());
function set(next: State) {
  let failed = false;
  try { localStorage.setItem(KEY, JSON.stringify({ ...next, failed: undefined })); } catch { failed = true; }
  state = { ...next, failed };
  tell();
}
// Another open tab changed something: take its version, so neither overwrites the other.
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); tell(); } });
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
export const saveSettings = (s: Partial<Settings>) => set({ ...state, settings: { ...state.settings, ...s } });
export const saveMessage = (m: Saved) => set({ ...state, saved: [m, ...state.saved.filter((x) => x.id !== m.id)].slice(0, 300) });
export const deleteMessage = (id: string) => set({ ...state, saved: state.saved.filter((x) => x.id !== id) });

export const addRoom = (r: Room) => set({ ...state, rooms: [...state.rooms, r] });
export const deleteRoom = (id: string) => set({ ...state, rooms: state.rooms.filter((r) => r.id !== id) });
export const editRoom = (id: string, f: (r: Room) => Room) => set({ ...state, rooms: state.rooms.map((r) => (r.id === id ? f(r) : r)) });
export const setMark = (roomId: string, testId: string, studentId: string, mark: Mark | null) => editRoom(roomId, (r) => ({
  ...r,
  tests: r.tests.map((t) => {
    if (t.id !== testId) return t;
    const marks = { ...t.marks };
    if (mark === null) delete marks[studentId]; else marks[studentId] = mark;
    return { ...t, marks };
  }),
}));
export const setParts = (roomId: string, testId: string, studentId: string, parts: number[]) => editRoom(roomId, (r) => ({
  ...r,
  tests: r.tests.map((t) => {
    if (t.id !== testId) return t;
    // The total is confirmed with Save, so changing the questions makes the paper unmarked again.
    const marks = { ...t.marks }; delete marks[studentId];
    return { ...t, marks, parts: { ...t.parts, [studentId]: parts } };
  }),
}));
export const addPaper = (p: Paper) => set({ ...state, papers: [p, ...state.papers] });
export const deletePaper = (id: string) => set({ ...state, papers: state.papers.filter((p) => p.id !== id) });
export const editPaper = (id: string, f: (p: Paper) => Paper) => set({ ...state, papers: state.papers.map((p) => (p.id === id ? f(p) : p)) });

const id = z.string().min(1).max(60), str = z.string().max(10_000);
const Backup = z.object({
  app: z.literal('chalkdesk'),
  settings: z.object({ teacher: str, designation: str, school: str, classes: z.array(str), bigText: z.boolean() }),
  saved: z.array(z.object({
    id, at: z.number(), topicId: str, title: str, text: str,
    audience: z.enum(['Parents', 'One parent', 'Students', 'Principal', 'Staff']), format: z.enum(['WhatsApp', 'Notice', 'Letter']), tone: z.enum(['Formal', 'Warm', 'Firm']),
    names: z.object({ Student: str.optional(), Class: str.optional() }),
  })),
  rooms: z.array(z.object({
    id, name: str,
    students: z.array(z.object({ id, roll: z.number(), name: str })),
    tests: z.array(z.object({ id, name: str, date: str, max: z.number().positive(), marks: z.record(z.string(), z.union([z.number().min(0), z.literal('AB')])), parts: z.record(z.string(), z.array(z.number().min(0))).optional() })),
    copies: z.array(z.object({ id, name: str, due: str, at: z.record(z.string(), z.union([z.literal(1), z.literal(2), z.literal(3)])) })).default([]),
  })),
  papers: z.array(z.object({ id, at: z.number(), title: str, klass: str, time: str, items: z.array(z.object({ id, topic: str, level: z.enum(['Easy', 'Hard']), marks: z.number().positive(), q: str, a: str })) })).default([]),
});
/** Everything except the access code, which should not travel in a file. */
export function backupText() {
  const { code: _, ...settings } = state.settings;
  return JSON.stringify({ app: 'chalkdesk', settings, saved: state.saved, rooms: state.rooms, papers: state.papers });
}
export function readBackup(text: string) {
  try { return Backup.parse(JSON.parse(text)); } catch { return null; }
}
export const restore = (b: NonNullable<ReturnType<typeof readBackup>>) => set({ settings: { ...b.settings, code: state.settings.code }, saved: b.saved, rooms: b.rooms, papers: b.papers });
