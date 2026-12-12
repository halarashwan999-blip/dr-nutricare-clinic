import { neon } from '@neondatabase/serverless';
import { application } from '../functions/app.mjs';
import { createNeonDb } from '../functions/neon-db.mjs';

const sql = neon(process.env.DATABASE_URL);
const db = createNeonDb(sql);
const handle = application({ db });

// Columns this build reads and writes that an older database may not have yet. Every
// statement is idempotent, so it is safe to run on each cold start; a failure is logged
// and never blocks a request.
const SCHEMA_STATEMENTS = [
  'ALTER TABLE app.users ADD COLUMN IF NOT EXISTS neck_cm integer',
  'ALTER TABLE app.users ADD COLUMN IF NOT EXISTS hip_cm integer',
  'ALTER TABLE app.users ADD COLUMN IF NOT EXISTS activity_level text',
  'ALTER TABLE app.users ADD COLUMN IF NOT EXISTS goal text',
  'ALTER TABLE app.vitals ADD COLUMN IF NOT EXISTS waist_cm integer',
  'ALTER TABLE app.vitals ADD COLUMN IF NOT EXISTS arm_cm integer',
  'ALTER TABLE app.vitals ADD COLUMN IF NOT EXISTS neck_cm integer',
  'ALTER TABLE app.vitals ADD COLUMN IF NOT EXISTS hip_cm integer',
  'ALTER TABLE app.meal_logs ALTER COLUMN calories DROP NOT NULL',
  'ALTER TABLE app.meal_logs ALTER COLUMN protein DROP NOT NULL',
  'ALTER TABLE app.meal_logs ALTER COLUMN carbs DROP NOT NULL',
  'ALTER TABLE app.meal_logs ALTER COLUMN fat DROP NOT NULL',
];

let schemaReady = null;
function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      for (const statement of SCHEMA_STATEMENTS) {
        try {
          await sql.query(statement);
        } catch (error) {
          console.error('schema statement failed:', statement, error?.message);
        }
      }
    })();
  }
  return schemaReady;
}

export default async function handler(req, res) {
  try {
    await ensureSchema();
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