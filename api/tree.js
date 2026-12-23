import { redis } from './_lib.js';

// Kunci baru untuk mode bebas. Data versi lama (pohon-natal:v / pohon-natal:s) hanya dibaca, tidak pernah ditimpa.
const KV = 'pohon-natal:bebas:v', KS = 'pohon-natal:bebas:s', OLD = 'pohon-natal:s';
// Simpan hanya kalau versi yang dikirim sama dengan versi di server (mencegah saling timpa).
const LUA = "local v=tonumber(redis.call('GET',KEYS[1]) or '0') if v~=tonumber(ARGV[1]) then return {0,v} end redis.call('SET',KEYS[2],ARGV[2]) redis.call('SET',KEYS[1],v+1) return {1,v+1}";

async function current() {
  const [v, s, old] = await redis(['MGET', KV, KS, OLD]);
  return { v: Number(v || 0), s: s ? JSON.parse(s) : old ? fromOld(JSON.parse(old)) : null };
}

// Bawa hiasan pohon versi lama. Dulu posisi kado dihitung dari pot, sekarang dari ruangan.
function fromOld(o) {
  if (!Array.isArray(o.decor) || !o.decor.length) return null;
  const x = Number(o.potX) || 500;
  return {
    size: 'besar', x, lightsOn: !!o.lightsOn, snowOn: !!o.snowOn,
    decor: o.decor.map(d => (d.t === 'gift' ? { ...d, x: d.x + x, y: 564 } : d)),
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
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
