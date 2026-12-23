import { useState } from 'react';
import { Button, Field, TabTop } from '../components/ui';
import { backupText, readBackup, restore, saveSettings, useStore } from '../lib/store';
import { saveFile } from '../lib/files';
export default function Settings() {
  const { settings: s } = useStore(), [classes, setClasses] = useState(s.classes.join(', ')), [note, setNote] = useState('');
  async function open(f: File | undefined) {
    if (!f) return;
    const b = readBackup(await f.text());
    if (!b) { setNote('That file is not a ChalkDesk backup.'); return; }
    if (!window.confirm(`Replace everything on this phone with this backup? It has ${b.rooms.length} classes and ${b.saved.length} messages.`)) return;
    restore(b); setClasses(b.settings.classes.join(', ')); setNote('Backup restored.');
  }
  return (
    <><TabTop title="Settings" /><main className="mx-auto max-w-xl space-y-5 px-4 pb-28 pt-5">
      <p className="text-muted">These are used to sign your messages. Changes save as you type.</p>
      <Field label="Your name"><input className="input" maxLength={80} autoComplete="name" value={s.teacher} placeholder="Dr. Anita Singh" onChange={(e) => saveSettings({ teacher: e.target.value })} /></Field>
      <Field label="Designation"><input className="input" maxLength={80} value={s.designation} placeholder="TGT Mathematics" onChange={(e) => saveSettings({ designation: e.target.value })} /></Field>
      <Field label="School"><input className="input" maxLength={120} value={s.school} onChange={(e) => saveSettings({ school: e.target.value })} /></Field>
      <Field label="Your classes"><input className="input" value={classes} placeholder="9 A, 10 B" onChange={(e) => { setClasses(e.target.value); saveSettings({ classes: e.target.value.split(',').map((c) => c.trim()).filter(Boolean) }); }} /></Field>
      <Field label="Access code"><input className="input" autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck={false} value={s.code} onChange={(e) => saveSettings({ code: e.target.value.trim() })} /></Field>
      <label className="flex min-h-12 items-center gap-3 font-medium"><input type="checkbox" className="h-6 w-6 accent-board" checked={s.bigText} onChange={(e) => saveSettings({ bigText: e.target.checked })} />Larger text</label>
      <section className="border-t border-line pt-5"><h2 className="font-bold">Backup</h2><p className="mt-1 text-muted">Marks and messages are only on this phone. Save a backup often, and keep it somewhere private, because it has students’ names and marks.</p>
        <div className="mt-3 flex gap-2"><Button className="flex-1" onClick={() => { setNote(''); saveFile(`chalkdesk-backup-${new Date().toISOString().slice(0, 10)}.json`, new Blob([backupText()], { type: 'application/json' })).catch(() => setNote('Could not save the backup. Please try again.')); }}>Save backup</Button>
          <label className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface px-4 font-medium focus-within:outline-3 focus-within:outline-board">Restore<input type="file" accept=".json,application/json" className="sr-only" onChange={(e) => { void open(e.target.files?.[0]); e.target.value = ''; }} /></label></div>
        {note && <p role="status" className="mt-2">{note}</p>}</section>
      <section className="border-t border-line pt-5 text-muted"><h2 className="font-bold text-ink">Privacy</h2><p className="mt-1">Your class lists, marks and saved messages stay on this phone. The names you enter for the student, yourself and the school are replaced before anything is sent to the AI (Claude, by Anthropic). Everything else you type is sent, so leave out other people’s names and private details.</p></section>
    </main></>
  );
}
