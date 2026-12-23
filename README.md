# ChalkDesk

For a teacher's daily work:

- **Messages:** pick a topic, fill in the details, check the message, then copy it or send it on WhatsApp.
- **Marks:** paste a class list, enter marks, and get grades, ranks and averages, with Excel and PDF. Works offline, without the AI.
- **Copies:** track whose copies are submitted, checked and returned, and add up a paper question by question.
- **Maths papers:** questions for classes 6 to 10 with an answer key, as PDF. They are calculated in `src/lib/paper.ts`, not written by AI, and the tests work out every answer a second way.

Grades use the CBSE scale on the exact percentage. Absent students are left out of a test's ranks and average, and count as 0 in the total of all tests. The rules are in `src/lib/marks.ts`.

Install: open `/download` on the website. Android gets an APK; iPhone uses Safari > Share > Add to Home Screen.

## Setting up the AI

Messages are written by Claude through `api/write.ts`. Add two environment variables in Vercel (Project > Settings > Environment Variables), then redeploy:

| Name | Value |
| --- | --- |
| `ANTHROPIC_API_KEY` | A key from the Claude Console. Set a monthly spend limit there too. |
| `APP_ACCESS_CODE` | A long phrase you make up. The app asks for it in Settings, so strangers cannot spend your credit. |

## Privacy

Student, teacher and school names typed in their own boxes are swapped for placeholders on the phone (`src/lib/private.ts`) and put back after the message arrives. Everything else in the form is sent to Anthropic. Class lists, marks and saved messages stay on the phone. Settings can save and restore a backup file.

## Development

Needs Node 24.

```bash
npm install
npm run dev
npm test
npm run build && npm run e2e
```

The end-to-end tests run the real endpoint against `e2e/fake-ai.mjs`, so they need no key and cost nothing.
