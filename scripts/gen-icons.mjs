// Renders the ChalkDesk icons to PNG with Chromium.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const mark = '<path d="M15 21h34M15 32h34M15 43h19" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="m42 47 9-9" stroke="#F4C93B" stroke-width="7" stroke-linecap="round"/>';
const svg = (size, pad, r) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64"><rect width="64" height="64" rx="${r}" fill="#1C4B3A"/><g transform="translate(${pad},${pad}) scale(${(64 - pad * 2) / 64})">${mark}</g></svg>`;
mkdirSync('resources', { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH }), p = await b.newPage();
for (const [path, size, pad, r] of [['public/icon-192.png', 192, 0, 14], ['public/icon-512.png', 512, 0, 14], ['public/icon-maskable-512.png', 512, 8, 0], ['public/apple-touch-icon.png', 180, 3, 0], ['resources/icon.png', 1024, 3, 0], ['resources/splash.png', 2732, 26, 0]]) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<body style="margin:0">${svg(size, pad, r)}</body>`);
  await p.screenshot({ path, omitBackground: true });
}
await b.close();
