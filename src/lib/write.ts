import { Capacitor } from '@capacitor/core';
import type { Audience, Format, Tone } from './topics';
type Common = { audience: Audience; format: Format; tone: Tone };
export type WriteRequest = Common & ({ mode: 'write'; topic: string; details: string } | { mode: 'revise'; text: string; instruction: string });
const BASE = Capacitor.isNativePlatform() ? String(import.meta.env.VITE_PUBLIC_APP_URL ?? '') : '';

/** Streams the message, calling onText with everything written so far. Throws an Error with a readable message. */
export async function write(body: WriteRequest, code: string, onText: (all: string) => void, signal: AbortSignal): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api/write`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Access-Code': code }, body: JSON.stringify(body), signal });
  } catch (e) {
    if (signal.aborted) throw e;
    throw new Error('No connection. Writing needs the internet, but your saved messages still open.');
  }
  if (!res.ok || !res.body) throw new Error((await res.json().catch(() => null))?.error ?? 'The writing service is not available. Please try again.');
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = '', all = '', done = false;
  for (;;) {
    let r: ReadableStreamReadResult<string>;
    try { r = await reader.read(); } catch (e) { if (signal.aborted) throw e; break; }
    if (r.done) break;
    buf += r.value;
    const lines = buf.split('\n'); buf = lines.pop() ?? '';
    for (const line of lines) {
      if (!line) continue;
      const m = JSON.parse(line) as { t?: string; done?: true; error?: string };
      if (m.error) throw new Error(m.error);
      if (m.t) { all += m.t; onText(all); }
      if (m.done) done = true;
    }
  }
  if (!done || !all.trim()) throw new Error('The connection dropped before the message was finished. Please try again.');
  return all.trim();
}
