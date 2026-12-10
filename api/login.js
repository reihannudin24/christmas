import crypto from 'node:crypto';
import { resolveUser, PASSWORD, sign } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Gunakan POST.' });
  const { u = '', p = '' } = req.body || {};
  const user = resolveUser(u);
  const sha = s => crypto.createHash('sha256').update(String(s)).digest();
  if (!user || !crypto.timingSafeEqual(sha(p), sha(PASSWORD))) {
    await new Promise(r => setTimeout(r, 400));
    return res.status(401).json({ error: 'Nama pengguna atau kata sandi salah.' });
  }
  res.status(200).json({ u: user, token: sign(user) });
}
