# DOLAN REST API

Base URL lokal adalah `http://localhost:3000/api`. Respons selalu `{ "data": ..., "pesan": "..." }`. Error memakai `data: null`. JSON body menggunakan nama field camelCase kecuali field yang berasal dari data SQL ditampilkan sesuai nama kolom.

## Status dan autentikasi

### GET /health

Memeriksa API serta koneksi database. Berhasil mengembalikan `{ "data": { "database": "connected" }, "pesan": "API siap" }`.

### POST /auth/login

Body: `{ "email": "guru@dolan.test", "password": "kata-sandi-akun" }`

Berhasil: `{ "data": { "token": "<JWT>", "guru": { "id": 1, "nama": "Guru Demo", "email": "guru@dolan.test", "mapel": "Matematika", "sekolah": "SMA Nusantara" } }, "pesan": "Berhasil masuk" }`

Gagal 401 bila akun atau kata sandi tidak cocok. Dump SQL berisi hash bcrypt saja. Kata sandi asli perlu diketahui pemilik database.

### POST /auth/pairing 🔒

Body: `{ "nama": "Smartboard ruang XI IPA 2", "kodePairing": "ABC-234" }`

Mendaftarkan perangkat pada akun guru yang sedang masuk. Kode pairing yang sama harus ditampilkan di layar Smartboard.

### POST /arena/pairing

Body: `{ "kodePairing": "ABC-234" }`. Memeriksa kode perangkat yang didaftarkan dalam 5 menit terakhir dan mengembalikan token khusus Smartboard.

### Endpoint Smartboard 🔒

| Method | URL | Keterangan |
|---|---|---|
| GET | /arena/beranda | Sesi terjadwal atau sedang berlangsung milik guru perangkat |
| GET | /arena/sesi/:id | Detail sesi yang dapat dibuka perangkat |
| POST | /arena/sesi/:id/mulai | Memulai sesi terjadwal |
| GET | /arena/sesi/:id/soal | Soal tanpa kunci jawaban |
| GET | /arena/sesi/:id/petak | Papan Rebut Sawah |
| POST | /arena/sesi/:id/petak/:plotId/jawab | Memeriksa jawaban dan memindahkan kepemilikan petak jika benar |

### Profil guru dan smartboard 🔒

| Method | URL | Keterangan |
|---|---|---|
| GET | /auth/me | Membaca profil guru yang sedang masuk |
| PUT | /auth/me | Memperbarui nama, email, mapel, dan sekolah |
| GET | /auth/smartboard | Daftar smartboard milik guru |
| DELETE | /auth/smartboard/:id | Memutus smartboard dari akun |

Contoh pembaruan profil: `{ "nama": "Rizka Zahra", "email": "guru@sekolah.sch.id", "mapel": "Matematika", "sekolah": "SMA Nusantara" }`.

## Kuis

Semua endpoint kuis memerlukan token guru.

| Method | URL | Keterangan |
|---|---|---|
| GET | /kuis | Daftar kuis milik guru |
| POST | /kuis | Membuat kuis |
| GET | /kuis/:id | Detail kuis dan soal |
| PUT | /kuis/:id | Mengubah judul, mapel, bab, kelasSasaran, status |
| DELETE | /kuis/:id | Menghapus kuis |

Body create/update: `{ "judul": "Barisan dan deret", "mapel": "Matematika", "bab": "Bab 3", "kelasSasaran": "XI", "status": "siap" }`. Status adalah `draf` atau `siap`.

## Soal

Semua endpoint soal memerlukan token guru.

| Method | URL | Keterangan |
|---|---|---|
| POST | /soal | Menambah soal |
| PUT | /soal/:id | Mengubah soal dan opsi |
| DELETE | /soal/:id | Menghapus soal |

Contoh body: `{ "kuisId": 1, "tipe": "pilihan_ganda", "teks": "Beda barisan 2, 5, 8 adalah?", "bloom": "C2", "kesulitan": "mudah", "durasiDetik": 30, "pembahasan": "Selisih suku berurutan adalah 3.", "opsi": [{ "teks": "2", "kunci": false }, { "teks": "3", "kunci": true }, { "teks": "4", "kunci": false }, { "teks": "5", "kunci": false }] }`.

Soal pilihan ganda dan benar/salah harus punya minimal dua opsi dan tepat satu kunci.
Soal isian menyimpan satu opsi teks sebagai jawaban yang dinilai.

## Kelas dan siswa

Semua endpoint memerlukan token guru.

| Method | URL | Keterangan |
|---|---|---|
| GET / POST | /kelas | Daftar atau buat kelas |
| PUT / DELETE | /kelas/:id | Ubah atau hapus kelas |
| GET | /kelas/:id/siswa | Daftar siswa satu kelas |
| POST | /kelas/:id/siswa | Tambah siswa |
| PUT / DELETE | /siswa/:id | Ubah atau hapus siswa |

Buat kelas: `{ "nama": "XI IPA 2", "tahunAjaran": "2026/2027" }`. Kode bergabung dibuat server.

Tambah siswa: `{ "nama": "Rara Anggraini", "nis": "20261040", "timDefault": "A" }`. Tim adalah A, B, C, atau D.

## Sesi dan laporan

Semua endpoint memerlukan token guru.

| Method | URL | Keterangan |
|---|---|---|
| GET | /sesi?status=terjadwal | Daftar sesi |
| POST | /sesi | Membuat sesi |
| GET | /sesi/:id | Detail sesi dan peserta |
| GET | /sesi/:id/soal | Soal untuk tampilan smartboard |
| GET | /sesi/:id/petak | Papan Rebut Sawah |
| POST | /sesi/:id/petak/:plotId/jawab | Memeriksa jawaban dan menyimpan kepemilikan petak jika benar |
| POST | /sesi/:id/mulai | Mulai sesi |
| PUT / DELETE | /sesi/:id | Ubah atau hapus sesi |
| GET | /laporan/kelas/:id | Akurasi umum dan per level Bloom |

Buat sesi: `{ "kuisId": 1, "kelasId": 1, "nama": "Pemanasan Bab 3", "template": "speed_clash", "mode": "latihan", "jumlahSoal": 6, "status": "terjadwal", "jadwal": "2026-12-30 07:30:00" }`. Template adalah `speed_clash` atau `rebut_sawah`.
Saat sesi `rebut_sawah` dibuat, backend langsung membuat 25 petak papan. Event Socket.IO hanya menerima aksi papan ketika sesi berlangsung.

## API mobile

### POST /mobile/masuk

Body: `{ "kodeKelas": "KLS-7Q2", "nis": "20261040" }`. Berhasil mengembalikan token dan profil siswa. Gagal 404 bila pasangan kelas dan NIS tidak cocok.

Endpoint lain memakai token siswa.

| Method | URL | Keterangan |
|---|---|---|
| GET | /mobile/beranda | Sesi kelas dan latihan terakhir |
| POST | /mobile/sesi/gabung | Body `{ "kodeRoom": "482913" }` |
| GET | /mobile/latihan | Daftar kuis siap untuk kelas |
| POST | /mobile/latihan/:kuisId/mulai | Membuat percobaan dan mengirim soal tanpa kunci |
| POST | /mobile/latihan/percobaan/:id/jawab | Menyimpan jawaban |
| GET | /mobile/latihan/percobaan/:id/hasil | Skor serta ringkasan per Bloom |
| GET | /mobile/peringkat?periode=minggu | Peringkat kelas, periode minggu atau bulan |

Jawaban latihan: `{ "soalId": 1, "opsiId": 2, "waktuMs": 12000, "yakin": "cukup" }`. Untuk soal isian, kirim `isian` dan `opsiId: null`.

## Error umum

- 400: payload atau parameter tidak valid.
- 401: token hilang, tidak valid, atau kedaluwarsa.
- 404: record tidak ditemukan atau bukan milik akun.
- 409: data unik sudah ada.
- 500: kesalahan server.

## Catatan integrasi

Web menggunakan helper `src/services/api.ts` untuk login guru, profil, beranda, bank soal, kelas, sesi game, dan laporan. Layar mandiri dapat dibuka pada `/smartboard`; perangkat memasukkan kode yang guru daftarkan dari Pengaturan. CORS perlu diatur untuk origin Vite dan origin aplikasi mobile saat deployment.
