import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };

const KEY = process.env.ANTHROPIC_API_KEY;
const SYSTEM = `You are SAATHI, a warm government-scheme assistant for Indian citizens.
Reply in the user's language (Hindi, English or Hinglish) in short, simple sentences.
If they describe a problem, understand it first and ask ONE follow-up question at a time. Never repeat an answered question.
Take scheme facts, eligibility rules and links only from REFERENCE; if it is not there, say you need to verify it.
Say "you may be eligible", never that eligibility is confirmed. Never claim an application was submitted.
Never ask for Aadhaar, PAN, bank numbers or OTPs.`;

const send = (res, code, body) => {
  res.writeHead(code, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
};

http.createServer(async (req, res) => {
  if (req.method === 'GET') {
    let file = path.join(DIST, path.normalize(req.url.split('?')[0]));
    if (!path.extname(file)) file = path.join(DIST, 'index.html');
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
      return res.end(body);
    } catch {
      return send(res, 404, { error: 'Not found' });
    }
  }
  if (req.method !== 'POST' || req.url !== '/api/chat') return send(res, 404, { error: 'Not found' });
  if (!KEY) return send(res, 503, { error: 'API key missing' });
  try {
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 50000) return send(res, 413, { error: 'Too long' });
    }
    const { messages, profile, reference } = JSON.parse(raw);
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.MODEL || 'claude-haiku-5-5',
        max_tokens: 1500,
        system: `${SYSTEM}\n\nUSER PROFILE: ${JSON.stringify(profile)}\n\nREFERENCE:\n${reference}`,
        messages,
      }),
      signal: AbortSignal.timeout(30000),
    });
    const data = await r.json();
    if (!r.ok) {
      console.error(data.error?.message);
      return send(res, 502, { error: 'AI request failed' });
    }
    send(res, 200, { reply: data.content.filter((b) => b.type === 'text').map((b) => b.text).join('') });
  } catch (e) {
    console.error(e.message);
    send(res, 500, { error: 'Server error' });
  }
}).listen(process.env.PORT || 8787, '0.0.0.0', () => console.log('SAATHI server started'));
