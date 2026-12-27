# DOLAN API

Backend Express, MariaDB/MySQL, dan Socket.io. Skema memakai dump database yang disediakan dan disimpan di `api/database/dolan.sql`.

## Menjalankan

1. Arahkan konfigurasi ke database DOLAN yang sudah tersedia. Impor `api/database/dolan.sql` hanya jika menyiapkan database baru yang kosong; jangan impor ulang ke database yang sudah berisi data.
2. Salin `api/.env.example` menjadi `api/.env`. Isi kredensial MySQL dan `JWT_SECRET` acak minimal 32 karakter.
3. Jalankan `npm install`, lalu `npm run dev` dari folder `api`.
4. API berjalan pada `http://localhost:3000`. Periksa `GET /api/health`.

Tambahkan origin Vite ke `CORS_ORIGIN`, misalnya `http://localhost:5173`.

Akun guru memakai email dan hash kata sandi yang sudah tersimpan di SQL. Kata sandi asli tidak tersimpan sebagai teks di dump. Gunakan kata sandi yang sudah diketahui, atau atur hash bcrypt baru di kolom `guru.password_hash` melalui phpMyAdmin.

## Rujukan API

- `docs/API.md` untuk endpoint dan contoh respons.
- `docs/EVENTS.md` untuk event Socket.io.
- `docs/dolan.postman_collection.json` untuk koleksi Postman.

Semua respons REST memakai bentuk `{ "data": ..., "pesan": "..." }`. Endpoint bertanda 🔒 membutuhkan token guru. Endpoint mobile mengeluarkan token siswa.

Frontend tetap di root proyek. Helper API berada di `src/services/api.ts`, dan URL dasarnya dapat diatur pada `.env.example`.

## Batas pairing saat ini

Endpoint pairing dan Socket.io sudah tersedia. UI sekarang masih menyimpan kode pairing di localStorage browser. Untuk memasangkan dua perangkat sungguhan, UI perlu menerbitkan serta memvalidasi kode lewat API, karena localStorage tidak dibagikan antarperangkat.
