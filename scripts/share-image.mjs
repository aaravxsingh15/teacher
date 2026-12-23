// Makes the picture shown when the download link is shared.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'node:fs';
const img = (f) => `data:image/${f.endsWith('svg') ? 'svg+xml' : 'png'};base64,${readFileSync(`public/${f}`).toString('base64')}`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto('http://localhost:4176/download');
await p.evaluate(({ icon, a, c }) => { document.body.innerHTML = `<div style="width:1200px;height:630px;overflow:hidden;position:relative;background:#1C4B3A;color:#fff"><div style="position:absolute;left:72px;top:150px;width:560px"><div style="display:flex;align-items:center;gap:16px;font-size:34px;font-weight:700"><img src="${icon}" width="56" height="56">ChalkDesk</div><div style="font-size:66px;line-height:1.08;font-weight:700;margin-top:34px">A teacher’s paperwork, done faster.</div></div><img src="${a}" style="position:absolute;left:660px;top:70px;width:270px;border-radius:24px"><img src="${c}" style="position:absolute;left:900px;top:130px;width:270px;border-radius:24px;box-shadow:0 0 0 6px #1C4B3A"></div>`; }, { icon: img('favicon.svg'), a: img('screenshots/results.png'), c: img('screenshots/paper.png') });
await p.waitForTimeout(400); await p.screenshot({ path: 'public/screenshots/share.png' }); await b.close();
