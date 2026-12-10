# Pohon Natalku — versi Vercel

Game merawat pohon Natal 14 hari untuk dua pemain (reihannudin & jennigwen).

## Isi folder

```
index.html      halaman game
api/login.js    cek nama pengguna + kata sandi di server, memberi token login
api/tree.js     simpan & ambil pohon bersama (Upstash Redis)
api/_lib.js     fungsi bersama (token, koneksi Redis)
package.json
```

## Environment variables yang dibutuhkan

| Nama | Isi |
|---|---|
| `APP_PASSWORD` | kata sandi login, misalnya `santatellme` |
| `AUTH_SECRET` | teks acak panjang (minimal 32 karakter), untuk menandatangani token login |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | otomatis terisi saat Upstash Redis dihubungkan |
| `APP_USERS` | opsional, default `reihannudin,jennigwen` |

Membuat `AUTH_SECRET` di terminal: `openssl rand -hex 32`

## Deploy lewat dashboard (tanpa terminal)

1. Buat repo baru di GitHub, lalu upload semua file di folder ini.
2. Di vercel.com: **Add New → Project**, pilih repo tadi, Framework Preset **Other**, klik **Deploy**.
3. Di project: tab **Storage → Create Database → Upstash for Redis** (paket gratis), lalu **Connect** ke project ini.
4. **Settings → Environment Variables**: tambahkan `APP_PASSWORD` dan `AUTH_SECRET`.
5. **Deployments → titik tiga di deploy terakhir → Redeploy** supaya variabel baru terbaca.

## Deploy lewat terminal

```bash
npm i -g vercel
cd pohon-natalku
vercel                      # login & buat project
vercel env add APP_PASSWORD
vercel env add AUTH_SECRET
# hubungkan Upstash Redis dari tab Storage di dashboard, lalu:
vercel --prod
```

## Catatan

- Data pohon disimpan di Redis dengan kunci `pohon-natal:v` dan `pohon-natal:s`. Hapus dua kunci itu dari dashboard Upstash kalau mau mulai dari nol.
- Halaman mengecek pohon terbaru setiap 6 detik. Kalau kalian berdua beraksi di detik yang sama, aksi yang kalah diminta diulang (tidak saling timpa).
- Login berlaku 30 hari. Mengganti `AUTH_SECRET` memaksa semua orang login ulang.
- Mode latihan tetap disimpan di browser masing-masing saja.
