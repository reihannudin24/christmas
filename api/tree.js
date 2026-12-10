import { verify, redis } from './_lib.js';

const KV = 'pohon-natal:v', KS = 'pohon-natal:s';
// Simpan hanya kalau versi yang dikirim sama dengan versi di server (mencegah saling timpa).
const LUA = "local v=tonumber(redis.call('GET',KEYS[1]) or '0') if v~=tonumber(ARGV[1]) then return {0,v} end redis.call('SET',KEYS[2],ARGV[2]) redis.call('SET',KEYS[1],v+1) return {1,v+1}";

async function current() {
  const [v, s] = await redis(['MGET', KV, KS]);
  return { v: Number(v || 0), s: s ? JSON.parse(s) : null };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const u = verify(req);
  if (!u) return res.status(401).json({ error: 'Silakan masuk lagi.' });
  try {
    if (req.method === 'GET') return res.status(200).json(await current());
    if (req.method === 'PUT') {
      const { v, s } = req.body || {};
      if (!s || typeof s !== 'object' || Array.isArray(s)) return res.status(400).json({ error: 'Data tidak valid.' });
      const str = JSON.stringify(s);
      if (str.length > 200000) return res.status(413).json({ error: 'Data terlalu besar.' });
      const [ok, nv] = await redis(['EVAL', LUA, '2', KV, KS, String(Number(v) || 0), str]);
      if (Number(ok) === 1) return res.status(200).json({ v: Number(nv) });
      return res.status(409).json(await current());
    }
    res.status(405).json({ error: 'Metode tidak didukung.' });
  } catch (e) {
    res.status(500).json({ error: e.message === 'no-redis' ? 'Database belum terhubung. Tambahkan Upstash Redis dari Vercel Marketplace.' : 'Server error.' });
  }
}
