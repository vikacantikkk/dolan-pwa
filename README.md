# DOLAN · Ruang Guru

Web memakai kembali tampilan demo DOLAN yang sudah ada: beranda, bank soal, sesi game, kelas & siswa, laporan, pengaturan, dan layar smartboard. Backend Express dan MariaDB/MySQL berada di folder `api/`.

## Menjalankan web

```powershell
npm run dev
```

## Menjalankan API

```powershell
cd api
npm run dev
```

Konfigurasi database dan JWT dibaca dari `api/.env`. API tidak mengimpor `dolan.sql` otomatis; file SQL perlu diimpor ke database yang namanya sesuai `DB_NAME`.

## Dokumentasi API

Lihat [docs/API.md](docs/API.md), [docs/EVENTS.md](docs/EVENTS.md), dan [koleksi Postman](docs/dolan.postman_collection.json).
