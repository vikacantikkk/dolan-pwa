import { query } from '../config/db.js'
export const jawabanLatihan = (latihanId) => query('SELECT id,soal_id,opsi_id,benar,waktu_ms,yakin,created_at FROM jawaban WHERE latihan_id=? ORDER BY id',[latihanId])
export const rekapBloom = kelasId => query('SELECT so.bloom,ROUND(AVG(j.benar)*100) AS persenBenar,COUNT(*) AS jumlahJawaban FROM jawaban j JOIN soal so ON so.id=j.soal_id JOIN siswa sw ON sw.id=j.siswa_id WHERE sw.kelas_id=? GROUP BY so.bloom ORDER BY so.bloom',[kelasId])
