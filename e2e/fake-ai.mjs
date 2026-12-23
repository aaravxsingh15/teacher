// Stands in for the Claude API: speaks its streaming format and records what it was sent.
import { createServer } from 'node:http';
const seen = [];
createServer(async (req, res) => {
  if (req.url === '/health') return res.end('ok');
  if (req.url === '/seen') return res.end(JSON.stringify(seen));
  let raw = ''; for await (const c of req) raw += c;
  const body = JSON.parse(raw), ask = body.messages[0].content; seen.push(body);
  if (ask.includes('NO-CREDIT')) { res.writeHead(400, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'credit' } })); }
  const refuse = ask.includes('REFUSE');
  const text = ask.startsWith('Revise') ? 'Dear Parent,\nShort version for [Student].\n[Teacher]'
    : ask.includes('Parent-teacher') ? 'Dear Parents,\n\nA Parent-Teacher Meeting will be held on Saturday, 9 January 2027, at 9:30 AM in the Maths Lab.\n\nWe will discuss your ward’s progress in Mathematics. Your presence is important, so kindly be on time.\n\nRegards,\n[Teacher]\n[Designation]\n[School]'
    : 'Dear Parent,\n\n[Student] of [Class] did not submit Exercise 4.2. Kindly send it by [date].\n\nRegards,\n[Teacher]\n[School]';
  res.writeHead(200, { 'content-type': 'text/event-stream' });
  const send = (type, o) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...o })}\n\n`);
  send('message_start', { message: { id: 'msg_1', type: 'message', role: 'assistant', model: body.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } });
  if (!refuse) {
    send('content_block_start', { index: 0, content_block: { type: 'text', text: '' } });
    for (const t of text.match(/[\s\S]{1,9}/g)) { send('content_block_delta', { index: 0, delta: { type: 'text_delta', text: t } }); await new Promise((r) => setTimeout(r, 10)); }
    send('content_block_stop', { index: 0 });
  }
  send('message_delta', { delta: { stop_reason: refuse ? 'refusal' : 'end_turn', stop_sequence: null }, usage: { output_tokens: 9 } });
  send('message_stop', {}); res.end();
}).listen(4180);
