# DOLAN · Ruang Guru

Prototipe dashboard web guru untuk halaman **Laporan** dan **Pengaturan**, dibuat dengan React, TypeScript, dan Vite.

## Menjalankan

```bash
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite. Halaman tersedia di `/#laporan` dan `/#pengaturan`.

## Laporan

- Filter kelas, kuis, dan periode dengan data contoh.
- Ringkasan sesi, skor, partisipasi, dan akurasi HOTS.
- Grafik level Bloom dan tren sesi, daftar siswa yang memerlukan perhatian, serta tinjauan soal.
- Ekspor CSV untuk Excel dan cetak laporan melalui dialog browser. Pilih “Save as PDF” untuk menyimpan PDF.

## Pengaturan

- Edit profil dan foto guru.
- Tambah dan putuskan smartboard pada daftar demo.
- Atur durasi, mode game, pembahasan, suara, pengacakan, waktu keluar, dan pengingat.
- Profil dan preferensi disimpan di localStorage browser.

## Batasan prototipe

Data laporan dan koneksi smartboard menggunakan simulasi. Integrasi perangkat, autentikasi, perubahan kata sandi, dan notifikasi memerlukan layanan backend. Menu modul lain ditampilkan sebagai konteks navigasi dan belum diaktifkan.

## Pemeriksaan

```bash
npm run build
npm run lint
```

## Smartboard

Buka Pengaturan → Smartboard untuk melihat QR, kode pasangan, dan nama perangkat. Pilih Lihat layar Smartboard untuk membuka /#smartboard.

- Panel Smartboard di Pengaturan menampilkan QR, kode pasangan demo yang berlaku 5 menit, dan daftar perangkat.
- Login demo menerima email dan kata sandi apa pun. Kata sandi tidak disimpan.
- Dashboard menyediakan pilihan kelas, sesi, dan riwayat selama layar demo dibuka.
- Tombol **Buka di layar** menampilkan pratinjau tiga soal interaktif.
- Tombol **Dashboard web** kembali ke halaman laporan.

QR hanya ditampilkan pada layar Smartboard. Kode demo dibagikan melalui penyimpanan browser pada origin yang sama. Verifikasi akun dan pemasangan antarperangkat memerlukan backend.


