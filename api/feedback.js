// Public proxy for Claude Code Lab feedback → Baserow
// No client secret needed; token lives in Vercel env BASEROW_TOKEN.

export const config = { runtime: 'nodejs' };

const BASEROW_URL =
  'https://api.baserow.io/api/database/rows/table/746002/?user_field_names=true';

const MAX_NAME = 200;
const MAX_NOTES = 20000;

export default async function handler(req, res) {
  // Permissive CORS — public form
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST')
    return res.status(405).json({ error: 'POST only' });

  const token = process.env.BASEROW_TOKEN;
  if (!token)
    return res.status(500).json({ error: 'Server not configured' });

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON' });
    }
  }
  if (!body || typeof body !== 'object')
    return res.status(400).json({ error: 'Body must be object' });

  const name = String(body.name || body.UserName || '').trim().slice(0, MAX_NAME);
  let notes = body.notes ?? body.Notes ?? body.feedback ?? body;
  if (typeof notes !== 'string') notes = JSON.stringify(notes);
  notes = notes.slice(0, MAX_NOTES);

  if (!name || !notes)
    return res.status(400).json({ error: 'name and notes required' });

  try {
    const r = await fetch(BASEROW_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${token}`,
      },
      body: JSON.stringify({ UserName: name, Notes: notes }),
    });
    const data = await r.json();
    if (!r.ok)
      return res.status(502).json({ error: 'Baserow error', detail: data });
    return res.status(200).json({ ok: true, row_id: data.id });
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
