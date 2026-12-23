# ChalkDesk

Writes a teacher's formal messages and notices. Pick a topic, fill in the details, check the message, then copy it or send it on WhatsApp.

Install: open `/download` on the website. Android gets an APK; iPhone uses Safari > Share > Add to Home Screen.

## Setting up the AI

Messages are written by Claude through `api/write.ts`. Add two environment variables in Vercel (Project > Settings > Environment Variables), then redeploy:

| Name | Value |
| --- | --- |
| `ANTHROPIC_API_KEY` | A key from the Claude Console. Set a monthly spend limit there too. |
| `APP_ACCESS_CODE` | A long phrase you make up. The app asks for it in Settings, so strangers cannot spend your credit. |

## Privacy

Student, teacher and school names typed in their own boxes are swapped for placeholders on the phone (`src/lib/private.ts`) and put back after the message arrives. Everything else in the form is sent to Anthropic. Saved messages stay on the phone.

## Development

Needs Node 24.

```bash
npm install
npm run dev
npm test
npm run build && npm run e2e
```

The end-to-end tests run the real endpoint against `e2e/fake-ai.mjs`, so they need no key and cost nothing.
