import { useState } from 'react';
import { Field } from '../components/ui';
import { saveSettings, useStore } from '../lib/store';
export default function Settings() {
  const { settings: s } = useStore(), [classes, setClasses] = useState(s.classes.join(', '));
  return (
    <main className="safe-top mx-auto max-w-xl space-y-5 px-4 pb-28">
      <div className="pt-6"><h1 className="text-2xl font-bold">Settings</h1><p className="mt-1 text-muted">These are used to sign your messages. Changes save as you type.</p></div>
      <Field label="Your name"><input className="input" maxLength={80} autoComplete="name" value={s.teacher} placeholder="Dr. Anita Singh" onChange={(e) => saveSettings({ teacher: e.target.value })} /></Field>
      <Field label="Designation"><input className="input" maxLength={80} value={s.designation} placeholder="TGT Mathematics" onChange={(e) => saveSettings({ designation: e.target.value })} /></Field>
      <Field label="School"><input className="input" maxLength={120} value={s.school} onChange={(e) => saveSettings({ school: e.target.value })} /></Field>
      <Field label="Your classes"><input className="input" value={classes} placeholder="9 A, 10 B" onChange={(e) => { setClasses(e.target.value); saveSettings({ classes: e.target.value.split(',').map((c) => c.trim()).filter(Boolean) }); }} /></Field>
      <Field label="Access code"><input className="input" autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck={false} value={s.code} onChange={(e) => saveSettings({ code: e.target.value.trim() })} /></Field>
      <label className="flex min-h-12 items-center gap-3 font-medium"><input type="checkbox" className="h-6 w-6 accent-board" checked={s.bigText} onChange={(e) => saveSettings({ bigText: e.target.checked })} />Larger text</label>
      <section className="border-t border-line pt-5 text-muted"><h2 className="font-bold text-ink">Privacy</h2><p className="mt-1">Your saved messages stay on this phone. The names you enter for the student, yourself and the school are replaced before anything is sent to the AI (Claude, by Anthropic). Everything else you type is sent, so leave out other people’s names and private details.</p></section>
    </main>
  );
}
