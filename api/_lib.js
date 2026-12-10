import crypto from 'node:crypto';

export const USERS = ['reihannudin', 'jennigwen'];

// Login pakai email (atau nama pendek) -> id pemain di game.
const ACCOUNTS = {
  'reihannudin24@gmail.com': 'reihannudin',
  'jennigwen25@gmail.com': 'jennigwen',
};
export function resolveUser(input) {
  const s = String(input).trim().toLowerCase();
  if (ACCOUNTS[s]) return ACCOUNTS[s];
  const hit = Object.entries(ACCOUNTS).find(([e, id]) => s === id || s === e.split('@')[0]);
  return hit ? hit[1] : null;
}

export const PASSWORD = process.env.APP_PASSWORD || 'santatellme';
const SECRET = process.env.AUTH_SECRET || 'pohon-natal-reihannudin-jennigwen-2026-secret';
const b64 = s => Buffer.from(s).toString('base64url');
const mac = body => crypto.createHmac('sha256', SECRET).update(body).digest('base64url');

export function sign(u) {
  const body = b64(JSON.stringify({ u, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 }));
  return body + '.' + mac(body);
}

export function verify(req) {
  const h = req.headers.authorization || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  const [body, sig] = t.split('.');
  if (!body || !sig || !SECRET) return null;
  const a = Buffer.from(sig), b = Buffer.from(mac(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const d = JSON.parse(Buffer.from(body, 'base64url').toString());
    return d.exp > Date.now() && USERS.includes(d.u) ? d.u : null;
  } catch { return null; }
}

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export async function redis(cmd) {
  if (!URL_ || !TOKEN) throw new Error('no-redis');
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
