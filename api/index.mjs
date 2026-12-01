import { neon } from '@neondatabase/serverless';
import { application } from '../functions/app.mjs';
import { createNeonDb } from '../functions/neon-db.mjs';

const db = createNeonDb(neon(process.env.DATABASE_URL));
const handle = application({ db });

export default async function handler(req, res) {
  if (req.method === 'GET' && String(req.url).includes('dbcheck=1')) {
    const out = { has_url: Boolean(process.env.DATABASE_URL) };
    try {
      const t = await neon(process.env.DATABASE_URL).query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'app' ORDER BY 1", []);
      out.tables = t.map((r) => r.table_name);
    } catch (e) { out.error = String(e?.message ?? e).slice(0, 200); }
    res.status(200).json(out);
    return;
  }
  try {
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers.host;
    const url = `${protocol}://${host}${req.url}`;

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value !== undefined) {
        headers.set(key, Array.isArray(value) ? value.join(', ') : String(value));
      }
    }

    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const body = hasBody
      ? typeof req.body === 'string'
        ? req.body
        : JSON.stringify(req.body ?? {})
      : undefined;

    const webRequest = new Request(url, {
      method: req.method,
      headers,
      body,
    });

    const response = await handle(webRequest);
    res.status(response.status);

    response.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'set-cookie') {
        const existing = res.getHeader('Set-Cookie');
        const list = Array.isArray(existing) ? existing : existing ? [String(existing)] : [];
        list.push(value);
        res.setHeader('Set-Cookie', list);
      } else {
        res.setHeader(key, value);
      }
    });

    const arrayBuffer = await response.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err) {
    console.error('API Error:', err);
    res.status(500).json({ error: 'internal_server_error' });
  }
}