import crypto from 'node:crypto';
import { USERS, sign } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Gunakan POST.' });
  const PW = process.env.APP_PASSWORD;
  if (!PW || !process.env.AUTH_SECRET)
    return res.status(500).json({ error: 'Server belum diatur: isi APP_PASSWORD dan AUTH_SECRET di Vercel.' });
  const { u = '', p = '' } = req.body || {};
  const user = String(u).trim().toLowerCase();
  const sha = s => crypto.createHash('sha256').update(String(s)).digest();
  if (!USERS.includes(user) || !crypto.timingSafeEqual(sha(p), sha(PW))) {
    await new Promise(r => setTimeout(r, 400));
    return res.status(401).json({ error: 'Nama pengguna atau kata sandi salah.' });
  }
  res.status(200).json({ u: user, token: sign(user) });
}
