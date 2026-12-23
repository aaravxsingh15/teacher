import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import QRCode from 'qrcode';
import { Download as Dl, Share } from 'lucide-react';
const APK = '/downloads/chalkdesk.apk';
export default function Download() {
  const host = window.location.host, target = `${window.location.origin}/download`;
  const [qr, setQr] = useState(''), [size, setSize] = useState<string | null>(null);
  useEffect(() => { void QRCode.toDataURL(target, { margin: 1, width: 400, color: { dark: '#14231C', light: '#FFFFFF' } }).then(setQr); }, [target]);
  // Offer the APK only when it is really on the server.
  useEffect(() => { void fetch(APK, { method: 'HEAD', cache: 'no-store' }).then((r) => { if (r.ok && !(r.headers.get('content-type') ?? 'text/html').includes('html')) { const n = Number(r.headers.get('content-length')); setSize(n ? ` (${(n / 1048576).toFixed(1)} MB)` : ''); } }).catch(() => undefined); }, []);
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document);
  const box = 'rounded-xl border border-line bg-surface p-5', steps = 'mt-4 list-decimal space-y-2 pl-5';
  const iphone = <section key="i" className={box}><h2 className="text-xl font-bold">iPhone and iPad</h2><ol className={steps}><li>Open <b>{host}</b> in Safari.</li><li>Tap <Share size={17} className="inline" aria-hidden="true" /> <b>Share</b>.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol><p className="mt-4 text-sm text-muted">Apple doesn’t allow apps to be installed from a download link.</p></section>;
  const android = <section key="a" className={box}><h2 className="text-xl font-bold">Android</h2>{size !== null ? <><a href={APK} download className="mt-4 flex min-h-14 items-center justify-center gap-2 rounded-xl bg-board px-4 font-semibold text-white"><Dl size={20} aria-hidden="true" />Download APK{size}</a><ol className={steps}><li>Open the file once it downloads.</li><li>If asked, allow your browser to install apps.</li><li>Tap <b>Install</b>.</li></ol><p className="mt-4 text-sm text-muted">Needs Android 8 or later. Play Protect may warn you because the app isn’t from the Play Store.</p></> : <ol className={steps}><li>Open <b>{host}</b> in Chrome.</li><li>Open the menu and tap <b>Add to Home screen</b>.</li><li>Tap <b>Install</b>.</li></ol>}</section>;
  return (
    <>
      <header className="safe-top on-board bg-board text-white">
        <div className="mx-auto grid max-w-4xl items-center gap-8 px-5 pt-6 md:grid-cols-[1.3fr_1fr]">
          <div className="pb-8 md:py-16">
            <p className="flex items-center gap-2 text-lg font-bold"><img src="/favicon.svg" width={32} height={32} alt="" />ChalkDesk</p>
            <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-5xl">A teacher’s paperwork, done faster.</h1>
            <p className="mt-4 max-w-md text-lg text-white/85">Get formal messages written for you. Enter marks once and get grades, ranks, Excel and PDF. Keep track of every copy, and make maths papers with an answer key.</p>
            <Link to="/" className="mt-6 inline-flex min-h-12 items-center rounded-xl border border-white/50 px-5 font-semibold">Open in browser</Link>
            {qr && <div className="mt-8 hidden items-center gap-4 md:flex"><img src={qr} width={120} height={120} alt={`QR code for ${target}`} className="rounded-xl" /><p className="max-w-44 text-white/85">Scan with your phone’s camera to install.</p></div>}
          </div>
          <img src="/screenshots/message.png" width={390} height={844} alt="A finished parent-teacher meeting message in ChalkDesk" className="mx-auto h-auto w-64 self-end rounded-t-3xl" />
        </div>
      </header>
      <main className="mx-auto grid max-w-4xl items-start gap-4 px-5 py-8 md:grid-cols-2">{ios ? [iphone, android] : [android, iphone]}</main>
      <p className="mx-auto max-w-4xl px-5 pb-10 text-muted">You need an access code to write messages. Enter it in Settings after you install. Mark sheets, copies and maths papers work without one.</p>
    </>
  );
}
