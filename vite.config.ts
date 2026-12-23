import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

/** Runs api/write.ts during `npm run dev` and `npm run preview`, as Vercel does in production. */
function localApi(): Plugin {
  const use = (s: { middlewares: import('vite').Connect.Server }) => {
    s.middlewares.use('/api/write', async (req, res) => {
      const mod = await import(new URL('./api/write.ts', import.meta.url).href);
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      const abort = new AbortController();
      res.on('close', () => abort.abort());
      const handler = mod[req.method ?? ''];
      if (!handler) { res.statusCode = 405; res.end(); return; }
      const r: Response = await handler(new Request('http://localhost/api/write', {
        method: req.method, headers: req.headers as Record<string, string>, signal: abort.signal,
        ...(req.method === 'POST' ? { body: Buffer.concat(chunks) } : {}),
      }));
      res.writeHead(r.status, Object.fromEntries(r.headers));
      if (r.body) for await (const c of r.body) res.write(c);
      res.end();
    });
  };
  return { name: 'local-api', configureServer: use, configurePreviewServer: use };
}

export default defineConfig({
  plugins: [
    react(), tailwindcss(), localApi(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'ChalkDesk', short_name: 'ChalkDesk', description: "Formal messages, mark sheets, copy checking and maths papers for teachers.",
        theme_color: '#1C4B3A', background_color: '#F3F6F4', display: 'standalone', orientation: 'portrait', start_url: '/', scope: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], globIgnores: ['screenshots/**'], navigateFallback: '/index.html', navigateFallbackDenylist: [/^\/(api|downloads)\//] },
    }),
  ],
  resolve: { alias: Object.fromEntries(['html2canvas', 'dompurify', 'canvg'].map((m) => [m, new URL('./src/lib/empty.ts', import.meta.url).pathname])) },
  build: { target: 'es2022' },
  test: { include: ['src/**/*.test.ts'] },
} as never);
