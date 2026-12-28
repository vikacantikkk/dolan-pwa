import { query } from '../config/db.js'
import { signToken } from '../middleware/token.js'
import { berhasil, gagal } from '../middleware/errorHandler.js'

export async function pairing(req,res) {
  const kode=String(req.body.kodePairing||'').trim().toUpperCase()
  if(!/^[A-Z0-9-]{4,10}$/.test(kode)) gagal(400,'Kode pairing tidak valid')
  const rows=await query('SELECT id,nama FROM smartboard WHERE kode_pairing=? AND terakhir_aktif>=NOW()-INTERVAL 5 MINUTE LIMIT 1',[kode])
  if(!rows.length) gagal(404,'Kode pairing tidak ditemukan atau sudah kedaluwarsa')
  await query('UPDATE smartboard SET terakhir_aktif=NOW() WHERE id=?',[rows[0].id])
  berhasil(res,{token:signToken({id:rows[0].id,role:'smartboard'}),smartboard:{id:rows[0].id,nama:rows[0].nama}},'Smartboard terhubung')
}
export async function beranda(req,res) {
  const rows=await query(`SELECT s.id,s.nama,s.kode_room,s.template,s.status,s.jadwal,s.jumlah_soal,k.judul AS kuis,kl.nama AS kelas
    FROM sesi s JOIN kuis k ON k.id=s.kuis_id JOIN kelas kl ON kl.id=s.kelas_id
    WHERE s.guru_id=? AND s.status IN ('terjadwal','berlangsung') ORDER BY s.id DESC`,[req.smartboard.guru_id])
  berhasil(res,rows,'Daftar sesi smartboard')
}

async function ownedSession(id, smartboardId) {
  const rows=await query(`SELECT s.*,k.judul AS kuis,kl.nama AS kelas FROM sesi s
    JOIN smartboard sb ON sb.guru_id=s.guru_id JOIN kuis k ON k.id=s.kuis_id JOIN kelas kl ON kl.id=s.kelas_id
    WHERE s.id=? AND sb.id=? AND s.status IN ('terjadwal','berlangsung') LIMIT 1`,[id,smartboardId])
  if(!rows.length) gagal(404,'Sesi tidak ditemukan atau tidak tersedia untuk smartboard ini')
  return rows[0]
}

export async function detailSesi(req,res) {
  const row=await ownedSession(req.params.id,req.smartboard.id)
  berhasil(res,row)
}

export async function mulaiSesi(req,res) {
  const row=await ownedSession(req.params.id,req.smartboard.id)
  if(row.status==='terjadwal') await query('UPDATE sesi SET status="berlangsung",mulai_at=COALESCE(mulai_at,NOW()) WHERE id=?',[row.id])
  berhasil(res,{...row,status:'berlangsung'},'Sesi dimulai')
}

export async function petak(req,res) {
  const row=await ownedSession(req.params.id,req.smartboard.id)
  if(row.template!=='rebut_sawah') gagal(400,'Sesi ini bukan Rebut Sawah')
  const plots=await query('SELECT id,baris,kolom,nilai,tim_pemilik AS timPemilik FROM petak_sawah WHERE sesi_id=? ORDER BY baris,kolom',[row.id])
  berhasil(res,plots)
}

export async function soal(req,res) {
  const row=await ownedSession(req.params.id,req.smartboard.id)
  const questions=await query('SELECT id,teks,bloom,durasi_detik FROM soal WHERE kuis_id=? ORDER BY id LIMIT ?',[row.kuis_id,Number(row.jumlah_soal)||10])
  for(const item of questions) item.opsi=await query('SELECT id,huruf,teks FROM opsi WHERE soal_id=? ORDER BY huruf',[item.id])
  berhasil(res,questions)
}

export async function jawabPetak(req,res) {
  const row=await ownedSession(req.params.id,req.smartboard.id)
  if(row.template!=='rebut_sawah'||row.status!=='berlangsung') gagal(400,'Sesi Rebut Sawah belum berlangsung')
  const plotId=Number(req.params.plotId), soalId=Number(req.body.soalId), opsiId=Number(req.body.opsiId)
  const tim=String(req.body.tim||'').toUpperCase()
  if(!Number.isInteger(plotId)||!Number.isInteger(soalId)||!Number.isInteger(opsiId)||!['A','B','C','D'].includes(tim)) gagal(400,'Jawaban atau tim tidak valid')
  const questions=await query('SELECT id FROM soal WHERE id=? AND kuis_id=?',[soalId,row.kuis_id])
  if(!questions.length) gagal(404,'Soal tidak ditemukan pada kuis sesi ini')
  const choices=await query('SELECT id,is_kunci FROM opsi WHERE id=? AND soal_id=?',[opsiId,soalId])
  if(!choices.length) gagal(404,'Pilihan jawaban tidak ditemukan')
  const plotRows=await query('SELECT id,baris,kolom,nilai,tim_pemilik AS timPemilik FROM petak_sawah WHERE id=? AND sesi_id=?',[plotId,row.id])
  if(!plotRows.length) gagal(404,'Petak tidak ditemukan')
  if(plotRows[0].timPemilik) gagal(409,'Petak ini sudah dimiliki tim lain')
  const benar=Boolean(choices[0].is_kunci)
  if(benar) {
    const updated=await query('UPDATE petak_sawah SET tim_pemilik=? WHERE id=? AND sesi_id=? AND tim_pemilik IS NULL',[tim,plotId,row.id])
    if(!updated.affectedRows) gagal(409,'Petak baru saja diambil tim lain')
  }
  const plots=await query('SELECT id,baris,kolom,nilai,tim_pemilik AS timPemilik FROM petak_sawah WHERE sesi_id=? ORDER BY baris,kolom',[row.id])
  berhasil(res,{benar,petak:plots},benar?'Jawaban benar, petak berhasil dimiliki':'Jawaban belum tepat')
}
