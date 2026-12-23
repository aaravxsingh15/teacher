import { byRoll, type Room, type Student } from './marks';
/** How far a student's copy has got. No entry means it has not been submitted. */
export type Stage = 1 | 2 | 3;
export type CopySet = { id: string; name: string; due: string; at: Record<string, Stage> };
export const STAGES = [
  { stage: 1, tab: 'Collect', done: 'Submitted', left: 'not submitted', all: 'Everyone submitted' },
  { stage: 2, tab: 'Check', done: 'Checked', left: 'to check', all: 'All checked' },
  { stage: 3, tab: 'Return', done: 'Returned', left: 'to return', all: 'All returned' },
] as const;
const at = (c: CopySet, s: Student) => c.at[s.id] ?? 0;
/** Students who matter at a stage: everyone when collecting, then only copies that reached the stage before. */
export const listFor = (room: Room, c: CopySet, stage: Stage) => [...room.students].sort(byRoll).filter((s) => at(c, s) >= stage - 1);
export const leftAt = (room: Room, c: CopySet, stage: Stage) => room.students.filter((s) => at(c, s) === stage - 1).sort(byRoll);
/** Ticks or unticks one stage. A copy that has moved further on is left alone. */
export function toggle(c: CopySet, id: string, stage: Stage): CopySet {
  const now = c.at[id] ?? 0, next = { ...c.at };
  if (now === stage - 1) next[id] = stage;
  else if (now !== stage) return c;
  else if (stage === 1) delete next[id];
  else next[id] = (stage - 1) as Stage;
  return { ...c, at: next };
}
export const tickAll = (room: Room, c: CopySet, stage: Stage): CopySet => ({ ...c, at: { ...c.at, ...Object.fromEntries(leftAt(room, c, stage).map((s) => [s.id, stage])) } });
export function progress(room: Room, c: CopySet) {
  const [a, b, d] = STAGES.map((s) => leftAt(room, c, s.stage).length);
  return a + b + d === 0 ? 'All returned' : [a && `${a} not submitted`, b && `${b} to check`, d && `${d} to return`].filter(Boolean).join(', ');
}
export const pendingText = (room: Room, c: CopySet) => `${c.name}, ${room.name}\nNot submitted yet:\n${leftAt(room, c, 1).map((s) => `${s.roll}. ${s.name}`).join('\n')}`;
export const addUp = (parts: number[]) => Math.round(parts.reduce((a, b) => a + b, 0) * 100) / 100;
