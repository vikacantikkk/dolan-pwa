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

## Pairing Smartboard

Guru membuka Pengaturan, lalu mendaftarkan kode yang tampil di layar. Browser Smartboard bisa dibuka langsung pada `/smartboard` dan memasukkan kode itu untuk mendapat token perangkat. Sesi dan aksi Rebut Sawah kemudian dibaca atau disimpan lewat endpoint Smartboard di `docs/API.md`.

Untuk memperbarui nilai papan sesi Rebut Sawah yang sudah ada, jalankan sekali `api/database/migrations/20261228-rebut-sawah-values.sql` pada database lokal. File ini mempertahankan pemilik petak dan mengubah petak tengah menjadi 500.
