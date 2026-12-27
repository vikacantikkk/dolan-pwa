import bcrypt from 'bcryptjs'
import { query } from '../config/db.js'
import { signToken } from '../middleware/token.js'
import { berhasil, gagal } from '../middleware/errorHandler.js'

export async function masuk(req,res) {
 const kode=String(req.body.kodeKelas||'').trim().toUpperCase(), nis=String(req.body.nis||'').trim()
 if(!kode||!nis) gagal(400,'Kode kelas dan NIS wajib diisi')
 const rows=await query('SELECT sw.id,sw.nama,sw.nis,sw.tim_default,sw.kelas_id,k.nama AS kelas FROM siswa sw JOIN kelas k ON k.id=sw.kelas_id WHERE k.kode_gabung=? AND sw.nis=?',[kode,nis])
 const siswa=rows[0]; if(!siswa) gagal(404,'Kode kelas atau NIS tidak ditemukan')
 await query('UPDATE siswa SET login_terakhir=NOW() WHERE id=?',[siswa.id])
 berhasil(res,{token:signToken({id:siswa.id,role:'siswa'}),siswa:{id:siswa.id,nama:siswa.nama,nis:siswa.nis,tim:siswa.tim_default,kelas:siswa.kelas}},'Berhasil masuk')
}
export async function beranda(req,res) {
 const sesi=await query('SELECT s.id,s.nama,s.kode_room,s.template,s.mode,s.status,s.jadwal FROM sesi s WHERE s.kelas_id=? AND s.status IN ("terjadwal","berlangsung") ORDER BY s.jadwal',[req.siswa.kelas_id])
 const latihan=await query('SELECT l.id,l.skor,l.mulai_at,k.id AS kuis_id,k.judul FROM latihan l JOIN kuis k ON k.id=l.kuis_id WHERE l.siswa_id=? ORDER BY l.mulai_at DESC LIMIT 5',[req.siswa.id])
 berhasil(res,{siswa:{id:req.siswa.id,nama:req.siswa.nama,kelas:req.siswa.kelas,tim:req.siswa.tim_default},sesi,latihan})
}
export async function gabung(req,res) {
 const kode=String(req.body.kodeRoom||'').trim()
 const rows=await query('SELECT id,nama,kode_room,template,mode,status FROM sesi WHERE kode_room=? AND kelas_id=? AND status IN ("terjadwal","berlangsung")',[kode,req.siswa.kelas_id])
 if(!rows.length) gagal(404,'Sesi tidak ditemukan untuk kelas siswa')
 const s=rows[0]
 await query('INSERT INTO peserta_sesi (sesi_id,siswa_id,tim,poin) VALUES (?,?,?,0) ON DUPLICATE KEY UPDATE tim=VALUES(tim)',[s.id,req.siswa.id,req.siswa.tim_default])
 berhasil(res,{sesiId:s.id,kodeRoom:s.kode_room,nama:s.nama,template:s.template,mode:s.mode},'Berhasil bergabung')
}
export async function daftarLatihan(req,res) {
 const rows=await query('SELECT k.id,k.judul,k.mapel,k.bab,k.status,COUNT(so.id) AS jumlahSoal FROM kuis k LEFT JOIN soal so ON so.kuis_id=k.id WHERE k.status="siap" AND (k.kelas_sasaran IS NULL OR ? LIKE CONCAT(k.kelas_sasaran,"%")) GROUP BY k.id ORDER BY k.created_at DESC',[req.siswa.kelas])
 berhasil(res,rows)
}
export async function mulaiLatihan(req,res) {
 const kuis=await query('SELECT k.id FROM kuis k JOIN kelas kl ON kl.guru_id=k.guru_id WHERE k.id=? AND kl.id=? AND k.status="siap" AND (k.kelas_sasaran IS NULL OR kl.nama LIKE CONCAT(k.kelas_sasaran,"%"))',[req.params.kuisId,req.siswa.kelas_id])
 if(!kuis.length) gagal(404,'Kuis tidak tersedia untuk kelas ini')
 const result=await query('INSERT INTO latihan (siswa_id,kuis_id) VALUES (?,?)',[req.siswa.id,req.params.kuisId])
 const soal=await query('SELECT so.id,so.teks,so.tipe,so.bloom,so.durasi_detik,op.id AS opsiId,op.huruf,op.teks AS opsi FROM soal so LEFT JOIN opsi op ON op.soal_id=so.id WHERE so.kuis_id=? ORDER BY so.id,op.huruf',[req.params.kuisId])
 const map=new Map()
 for(const r of soal){if(!map.has(r.id))map.set(r.id,{id:r.id,teks:r.teks,tipe:r.tipe,bloom:r.bloom,durasiDetik:r.durasi_detik,opsi:[]});if(r.opsiId)map.get(r.id).opsi.push({id:r.opsiId,huruf:r.huruf,teks:r.opsi})}
 berhasil(res,{id:result.insertId,kuisId:Number(req.params.kuisId),soal:[...map.values()]},'Latihan dimulai',201)
}
export async function jawab(req,res) {
 const {soalId,opsiId=null,isian=null,waktuMs=0,yakin='cukup'}=req.body
 if(!Number.isInteger(Number(soalId))||!['ragu','cukup','yakin'].includes(yakin)||!Number.isInteger(waktuMs)||waktuMs<0) gagal(400,'Jawaban tidak valid')
 const attempts=await query('SELECT id,kuis_id,selesai_at FROM latihan WHERE id=? AND siswa_id=?',[req.params.id,req.siswa.id])
 if(!attempts.length||attempts[0].selesai_at) gagal(404,'Percobaan latihan tidak ditemukan atau sudah selesai')
 const questions=await query('SELECT id,tipe FROM soal WHERE id=? AND kuis_id=?',[soalId,attempts[0].kuis_id])
 if(!questions.length) gagal(400,'Soal tidak termasuk kuis ini')
 let correct=false
 if(questions[0].tipe==='isian'){
   if(opsiId!==null||typeof isian!=='string'||!isian.trim()) gagal(400,'Jawaban isian wajib diisi')
   const keys=await query('SELECT teks FROM opsi WHERE soal_id=? AND is_kunci=1',[soalId])
   correct=keys.some(k=>k.teks.trim().toLowerCase()===isian.trim().toLowerCase())
 } else {
   if(!Number.isInteger(Number(opsiId))) gagal(400,'Pilih salah satu opsi')
   const options=await query('SELECT id,is_kunci FROM opsi WHERE id=? AND soal_id=?',[opsiId,soalId])
   if(!options.length) gagal(400,'Opsi tidak ditemukan untuk soal ini')
   correct=Boolean(options[0].is_kunci)
 }
 await query('INSERT INTO jawaban (siswa_id,soal_id,opsi_id,latihan_id,isian,benar,waktu_ms,yakin) VALUES (?,?,?,?,?,?,?,?)',[req.siswa.id,soalId,opsiId,req.params.id,isian,correct?1:0,waktuMs,yakin])
 berhasil(res,{benar:correct},'Jawaban tersimpan')
}
export async function hasil(req,res) {
 const a=await query('SELECT id,kuis_id,mulai_at,selesai_at FROM latihan WHERE id=? AND siswa_id=?',[req.params.id,req.siswa.id]); if(!a.length) gagal(404,'Percobaan latihan tidak ditemukan')
 const rows=await query('SELECT so.bloom,COUNT(*) AS dijawab,SUM(j.benar) AS benar FROM jawaban j JOIN soal so ON so.id=j.soal_id WHERE j.latihan_id=? GROUP BY so.bloom ORDER BY so.bloom',[req.params.id])
 const score=await query('SELECT COUNT(*) AS jumlah,SUM(benar) AS benar FROM jawaban WHERE latihan_id=?',[req.params.id])
 const hasil={jumlah:score[0].jumlah,benar:score[0].benar||0,skor:score[0].jumlah?Math.round(score[0].benar*100/score[0].jumlah):0,perBloom:rows}
 await query('UPDATE latihan SET skor=?,selesai_at=COALESCE(selesai_at,NOW()) WHERE id=?',[hasil.skor,req.params.id])
 berhasil(res,hasil)
}
export async function peringkat(req,res) {
 const periode=String(req.query.periode||'minggu')
 const condition=periode==='bulan'?'INTERVAL 30 DAY':'INTERVAL 7 DAY'
 const rows=await query(`SELECT sw.id,sw.nama,sw.tim_default AS tim,COALESCE(SUM(j.benar),0) AS benar,COUNT(j.id) AS dijawab,COALESCE(ROUND(SUM(j.benar)*100/NULLIF(COUNT(j.id),0)),0) AS skor FROM siswa sw LEFT JOIN jawaban j ON j.siswa_id=sw.id AND j.created_at>=DATE_SUB(NOW(),${condition}) WHERE sw.kelas_id=? GROUP BY sw.id ORDER BY skor DESC,benar DESC,sw.nama`,[req.siswa.kelas_id])
 berhasil(res,rows)
}
