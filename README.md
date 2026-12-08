# Ayo Sholat

Aplikasi jadwal sholat harian dan bulanan untuk kota-kota di Indonesia, lengkap dengan hitung mundur ke waktu sholat berikutnya dan mode terang/gelap.

## Menjalankan

```bash
npm install
npm run dev
```

Buka URL yang ditampilkan Vite (biasanya `http://localhost:5173`).

## Environment

Salin `.env.example` menjadi `.env`:

```
VITE_BASE_URL=https://api.myquran.com
```

Jika variabel ini kosong, aplikasi memakai `https://api.myquran.com` sebagai fallback.

## Sumber data

- Pencarian kota: `GET /v2/sholat/kota/cari/{keyword}`
- Jadwal bulanan: `GET /v2/sholat/jadwal/{id}/{yyyy}/{mm}`

Data disediakan oleh [api.myquran.com](https://api.myquran.com). Jam yang ditampilkan adalah jam lokal kota yang dipilih sesuai data API.

> Catatan zona waktu: API tidak menyertakan offset zona waktu. Penanda sholat aktif dan hitung mundur memakai jam perangkat, jadi jika kamu memilih kota di zona waktu berbeda (mis. WIB vs WIT) sementara perangkat memakai zona lain, hasilnya bisa selisih. Pilih kota yang sesuai dengan zona waktu perangkat.

## Catatan

- Kota terakhir dan preferensi tema disimpan di `localStorage`.
- Jadwal bulanan yang sudah diambil disimpan di `localStorage` (maksimal 12 bulan terakhir), sehingga aplikasi tetap menampilkan jadwal terakhir saat API tidak terjangkau.
- Notifikasi adzan belum tersedia.
- Perintah lain: `npm run build`, `npm run preview`, `npm run lint`, `npm test`, `npm run format`.
- CI otomatis di GitHub Actions (`.github/workflows/ci.yml`) menjalankan lint, test, dan build pada setiap push dan pull request.
