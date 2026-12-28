-- Jalankan sekali pada database DOLAN untuk memperbarui nilai papan Rebut Sawah lama.
-- Kepemilikan petak tidak diubah. Nilai petak menjadi 100/200/300 dan petak tengah 500.
UPDATE petak_sawah
SET nilai = CASE
  WHEN baris = 3 AND kolom = 3 THEN 500
  WHEN nilai = 10 THEN 100
  WHEN nilai = 20 THEN 200
  WHEN nilai = 30 THEN 300
  WHEN nilai = 50 THEN 300
  ELSE nilai
END
WHERE nilai IN (10, 20, 30, 50) OR (baris = 3 AND kolom = 3 AND nilai <> 500);
