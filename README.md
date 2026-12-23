# Pohon Natalku — versi Vercel

Kamar Natal yang bisa dihias bebas. Tanpa login, tanpa misi, semua hiasan langsung terbuka.

- **Pohon**: pilih ukuran sedang atau besar, pasang hiasan, kado, lampu, dan salju.
- **Tembok**: pilih warna, motif, dan pajangan.
- **Musik**: ketuk pemutar piringan hitam atau buka tab Musik. Ada 10 lagu: 7 lewat pemutar resmi YouTube (butuh internet), 3 lagu domain publik versi kotak musik.
- **Lagu otomatis**: lagu pertama diputar saat halaman dibuka. Kalau browser menahan suara, lagunya mulai di ketukan pertama.
- **Foto**: ambil gambar kamar, lalu bagikan atau download sebagai PNG.
- **Geser / Hapus / Batalkan / Kosongkan** berlaku untuk semuanya.

`index.html` bisa dibuka langsung di browser; hiasan tersimpan di perangkat itu.
Lagu YouTube tidak bisa diputar dari file. Untuk mencobanya di laptop, jalankan `npm start` lalu buka http://localhost:5173.

## Isi folder

```
index.html      halaman utama
api/tree.js     simpan & ambil hiasan bersama (Upstash Redis)
api/_lib.js     koneksi Redis
package.json
```

## Deploy ke Vercel

1. Di vercel.com: **Add New → Project**, pilih repo ini, Framework Preset **Other**, klik **Deploy**.
2. Supaya hiasannya sama di semua perangkat: tab **Storage → Create Database → Upstash for Redis**, **Connect** ke project, lalu **Redeploy**. `KV_REST_API_URL` dan `KV_REST_API_TOKEN` terisi otomatis.

Tanpa Redis halaman tetap jalan, tapi hiasan hanya tersimpan di perangkat masing-masing.
`APP_PASSWORD`, `AUTH_SECRET`, dan `APP_USERS` tidak dipakai lagi.

## Catatan

- Karena tanpa login, siapa pun yang punya tautannya bisa melihat dan mengubah hiasan bersama.
- Data disimpan dengan kunci `pohon-natal:bebas:v` dan `pohon-natal:bebas:s`. Data versi lama (`pohon-natal:v`, `pohon-natal:s`) tidak diubah.
- Halaman mengecek hiasan terbaru setiap 6 detik. Kalau dua orang mengubah di detik yang sama, perubahan yang kalah diminta diulang.
