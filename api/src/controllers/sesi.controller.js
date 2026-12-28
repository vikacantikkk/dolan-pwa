import { pool, query } from '../config/db.js'
import { berhasil, gagal } from '../middleware/errorHandler.js'

export async function daftar(req,res) {
 const status=String(req.query.status||'').trim()
 const kodeRoom=String(req.query.kodeRoom||'').trim()
 const params=[req.guru.id]
 let where='s.guru_id=?'
 if(status){ if(!['draf','terjadwal','berlangsung','selesai'].includes(status)) gagal(400,'Status sesi tidak valid'); where+=' AND s.status=?'; params.push(status) }
 if(kodeRoom){ if(!/^\d{6}$/.test(kodeRoom)) gagal(400,'Kode room harus enam digit'); where+=' AND s.kode_room=?'; params.push(kodeRoom) }
 const rows=await query(`SELECT s.*,k.judul AS kuis,kl.nama AS kelas FROM sesi s JOIN kuis k ON k.id=s.kuis_id JOIN kelas kl ON kl.id=s.kelas_id WHERE ${where} ORDER BY s.id DESC`,params)
 berhasil(res,rows)
}
export async function detail(req,res) {
 const rows=await query('SELECT s.*,k.judul AS kuis,kl.nama AS kelas FROM sesi s JOIN kuis k ON k.id=s.kuis_id JOIN kelas kl ON kl.id=s.kelas_id WHERE s.id=? AND s.guru_id=?',[req.params.id,req.guru.id])
 if(!rows.length)gagal(404,'Sesi tidak ditemukan')
 const peserta=await query('SELECT p.siswa_id AS siswaId,sw.nama,p.tim,p.poin,p.tereliminasi FROM peserta_sesi p JOIN siswa sw ON sw.id=p.siswa_id WHERE p.sesi_id=? ORDER BY p.poin DESC,sw.nama',[req.params.id])
 berhasil(res,{...rows[0],peserta})
}
export async function soal(req,res) {
 const sesi=await query('SELECT kuis_id,jumlah_soal FROM sesi WHERE id=? AND guru_id=?',[req.params.id,req.guru.id])
 if(!sesi.length)gagal(404,'Sesi tidak ditemukan')
 const rows=await query('SELECT id,tipe,teks,bloom,kesulitan,durasi_detik,pembahasan FROM soal WHERE kuis_id=? ORDER BY id LIMIT ?',[sesi[0].kuis_id,Number(sesi[0].jumlah_soal)||10])
 for(const item of rows)item.opsi=await query('SELECT id,huruf,teks,is_kunci FROM opsi WHERE soal_id=? ORDER BY huruf',[item.id])
 berhasil(res,rows)
}
export async function petak(req,res) {
 const sesi=await query('SELECT template FROM sesi WHERE id=? AND guru_id=?',[req.params.id,req.guru.id])
 if(!sesi.length)gagal(404,'Sesi tidak ditemukan')
 if(sesi[0].template!=='rebut_sawah')gagal(400,'Sesi ini tidak memakai template Rebut Sawah')
 const rows=await query('SELECT id,baris,kolom,nilai,tim_pemilik AS timPemilik FROM petak_sawah WHERE sesi_id=? ORDER BY baris,kolom',[req.params.id])
 berhasil(res,rows)
}
export async function jawabPetak(req,res) {
 const rows=await query('SELECT kuis_id,template,status FROM sesi WHERE id=? AND guru_id=?',[req.params.id,req.guru.id])
 if(!rows.length) gagal(404,'Sesi tidak ditemukan')
 const sesi=rows[0],plotId=Number(req.params.plotId),soalId=Number(req.body.soalId),opsiId=Number(req.body.opsiId),tim=String(req.body.tim||'').toUpperCase()
 if(sesi.template!=='rebut_sawah'||sesi.status!=='berlangsung') gagal(400,'Sesi Rebut Sawah belum berlangsung')
 if(!Number.isInteger(plotId)||!Number.isInteger(soalId)||!Number.isInteger(opsiId)||!['A','B','C','D'].includes(tim)) gagal(400,'Jawaban atau tim tidak valid')
 if(!(await query('SELECT id FROM soal WHERE id=? AND kuis_id=?',[soalId,sesi.kuis_id])).length) gagal(404,'Soal tidak ditemukan pada kuis sesi ini')
 const choices=await query('SELECT id,is_kunci FROM opsi WHERE id=? AND soal_id=?',[opsiId,soalId])
 if(!choices.length) gagal(404,'Pilihan jawaban tidak ditemukan')
 const plotRows=await query('SELECT id,baris,kolom,nilai,tim_pemilik AS timPemilik FROM petak_sawah WHERE id=? AND sesi_id=?',[plotId,req.params.id])
 if(!plotRows.length) gagal(404,'Petak tidak ditemukan')
 if(plotRows[0].timPemilik) gagal(409,'Petak ini sudah dimiliki tim lain')
 const benar=Boolean(choices[0].is_kunci)
 if(benar){const updated=await query('UPDATE petak_sawah SET tim_pemilik=? WHERE id=? AND sesi_id=? AND tim_pemilik IS NULL',[tim,plotId,req.params.id]);if(!updated.affectedRows) gagal(409,'Petak baru saja diambil tim lain')}
 const petak=await query('SELECT id,baris,kolom,nilai,tim_pemilik AS timPemilik FROM petak_sawah WHERE sesi_id=? ORDER BY baris,kolom',[req.params.id])
 berhasil(res,{benar,petak},benar?'Jawaban benar, petak berhasil dimiliki':'Jawaban belum tepat')
}
function roomCode(){return String(Math.floor(100000+Math.random()*900000))}
export async function buat(req,res) {
 const {kuisId,kelasId,nama,template,mode='latihan',jumlahSoal=10,status='draf',jadwal=null}=req.body
 if(!Number.isInteger(Number(kuisId))||!Number.isInteger(Number(kelasId))||!String(nama||'').trim()) gagal(400,'Kuis, kelas, dan nama sesi wajib diisi')
 if(!['speed_clash','rebut_sawah'].includes(template)||!['latihan','arena'].includes(mode)||!['draf','terjadwal'].includes(status)) gagal(400,'Template, mode, atau status sesi tidak valid')
 if(!Number.isInteger(jumlahSoal)||jumlahSoal<1||jumlahSoal>100) gagal(400,'Jumlah soal harus antara 1 dan 100')
 const owns=await query('SELECT (SELECT COUNT(*) FROM kuis WHERE id=? AND guru_id=?) AS q,(SELECT COUNT(*) FROM kelas WHERE id=? AND guru_id=?) AS c',[kuisId,req.guru.id,kelasId,req.guru.id])
 if(!owns[0].q||!owns[0].c) gagal(404,'Kuis atau kelas tidak ditemukan')
 let kodeRoom=roomCode()
 for(let i=0;i<10;i++){if(!(await query('SELECT id FROM sesi WHERE kode_room=?',[kodeRoom])).length)break;kodeRoom=roomCode()}
 const conn=await pool.getConnection()
 try {
  await conn.beginTransaction()
  const [result]=await conn.execute('INSERT INTO sesi (guru_id,kuis_id,kelas_id,nama,template,mode,jumlah_soal,kode_room,status,jadwal) VALUES (?,?,?,?,?,?,?,?,?,?)',[req.guru.id,kuisId,kelasId,nama.trim(),template,mode,jumlahSoal,kodeRoom,status,jadwal])
  if(template==='rebut_sawah'){
   const nilai=[[100,100,200,100,100],[100,200,300,200,100],[200,300,500,300,200],[100,200,300,200,100],[100,100,200,100,100]]
   const cells=nilai.flatMap((line,row)=>line.map((value,col)=>[result.insertId,row+1,col+1,value]))
   await conn.query('INSERT INTO petak_sawah (sesi_id,baris,kolom,nilai) VALUES ?',[cells])
  }
  await conn.commit()
  berhasil(res,{id:result.insertId,nama:nama.trim(),kodeRoom,status,template,mode},'Sesi dibuat',201)
 } catch(error){ await conn.rollback(); throw error } finally { conn.release() }
}
export async function ubah(req,res) {
 const {nama,template,mode,jumlahSoal,status,jadwal=null}=req.body
 if(!String(nama||'').trim()||!['speed_clash','rebut_sawah'].includes(template)||!['latihan','arena'].includes(mode)||!['draf','terjadwal','berlangsung','selesai'].includes(status)||!Number.isInteger(jumlahSoal)||jumlahSoal<1||jumlahSoal>100) gagal(400,'Data sesi tidak valid')
 const result=await query('UPDATE sesi SET nama=?,template=?,mode=?,jumlah_soal=?,status=?,jadwal=? WHERE id=? AND guru_id=?',[nama.trim(),template,mode,jumlahSoal,status,jadwal,req.params.id,req.guru.id])
 if(!result.affectedRows) gagal(404,'Sesi tidak ditemukan')
 berhasil(res,{id:Number(req.params.id),nama:nama.trim(),template,mode,jumlahSoal,status,jadwal},'Sesi diperbarui')
}
export async function hapus(req,res) {
 const result=await query('DELETE FROM sesi WHERE id=? AND guru_id=?',[req.params.id,req.guru.id])
 if(!result.affectedRows) gagal(404,'Sesi tidak ditemukan')
 berhasil(res,{id:Number(req.params.id)},'Sesi dihapus')
}
export async function mulai(req,res) {
 const rows=await query('UPDATE sesi SET status="berlangsung", mulai_at=COALESCE(mulai_at,NOW()) WHERE id=? AND guru_id=? AND status IN ("draf","terjadwal")',[req.params.id,req.guru.id])
 if(!rows.affectedRows) gagal(404,'Sesi tidak ditemukan atau tidak dapat dimulai')
 const [sesi]=await query('SELECT id,kode_room,nama,template,mode,jumlah_soal,status FROM sesi WHERE id=?',[req.params.id])
 berhasil(res,sesi,'Sesi dimulai')
}
