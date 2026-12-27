import { query } from '../config/db.js'
import { berhasil, gagal } from '../middleware/errorHandler.js'
export async function kelas(req,res) {
 const id=Number(req.params.id)
 const owns=await query('SELECT id FROM kelas WHERE id=? AND guru_id=?',[id,req.guru.id])
 if(!owns.length) gagal(404,'Kelas tidak ditemukan')
 const rows=await query(`SELECT so.bloom,ROUND(AVG(j.benar)*100) AS persenBenar,COUNT(*) AS jumlahJawaban
 FROM jawaban j JOIN soal so ON so.id=j.soal_id JOIN siswa sw ON sw.id=j.siswa_id
 WHERE sw.kelas_id=? GROUP BY so.bloom ORDER BY so.bloom`,[id])
 const total=await query('SELECT COUNT(*) AS jumlah, ROUND(AVG(j.benar)*100) AS akurasi FROM jawaban j JOIN siswa sw ON sw.id=j.siswa_id WHERE sw.kelas_id=?',[id])
 const classRows=await query('SELECT COUNT(*) AS jumlahSiswa FROM siswa WHERE kelas_id=?',[id])
 const activeRows=await query('SELECT COUNT(DISTINCT j.siswa_id) AS siswaAktif FROM jawaban j JOIN siswa sw ON sw.id=j.siswa_id WHERE sw.kelas_id=?',[id])
 const sessionRows=await query("SELECT COUNT(*) AS sesiSelesai FROM sesi WHERE kelas_id=? AND status='selesai'",[id])
 const scoreRows=await query('SELECT ROUND(AVG(l.skor)) AS rataRataSkor FROM latihan l JOIN siswa sw ON sw.id=l.siswa_id WHERE sw.kelas_id=?',[id])
 const hardQuestions=await query('SELECT so.id,so.teks,so.bloom,ROUND(AVG(j.benar)*100) AS persenBenar,COUNT(*) AS jumlahJawaban FROM jawaban j JOIN soal so ON so.id=j.soal_id JOIN siswa sw ON sw.id=j.siswa_id WHERE sw.kelas_id=? GROUP BY so.id,so.teks,so.bloom ORDER BY persenBenar ASC LIMIT 5',[id])
 const attention=await query('SELECT sw.nama,ROUND(AVG(j.benar)*100) AS akurasi FROM jawaban j JOIN siswa sw ON sw.id=j.siswa_id WHERE sw.kelas_id=? GROUP BY sw.id,sw.nama ORDER BY akurasi ASC LIMIT 4',[id])
 const jumlahSiswa=Number(classRows[0].jumlahSiswa)||0
 const siswaAktif=Number(activeRows[0].siswaAktif)||0
 berhasil(res,{kelasId:id,akurasi:Number(total[0].akurasi)||0,jumlahJawaban:Number(total[0].jumlah)||0,perBloom:rows,sesiSelesai:Number(sessionRows[0].sesiSelesai)||0,rataRataSkor:Number(scoreRows[0].rataRataSkor)||0,jumlahSiswa,siswaAktif,partisipasi:jumlahSiswa?Math.round(siswaAktif*100/jumlahSiswa):0,soalSulit:hardQuestions,siswaPerhatian:attention})
}
