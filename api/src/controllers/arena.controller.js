import { query } from '../config/db.js'
import { signToken } from '../middleware/token.js'
import { berhasil, gagal } from '../middleware/errorHandler.js'

export async function pairing(req,res) {
  const kode=String(req.body.kodePairing||'').trim().toUpperCase()
  if(!/^[A-Z0-9-]{4,10}$/.test(kode)) gagal(400,'Kode pairing tidak valid')
  const rows=await query('SELECT id,nama FROM smartboard WHERE kode_pairing=? LIMIT 1',[kode])
  if(!rows.length) gagal(404,'Kode pairing tidak ditemukan atau sudah kedaluwarsa')
  await query('UPDATE smartboard SET terakhir_aktif=NOW() WHERE id=?',[rows[0].id])
  berhasil(res,{token:signToken({id:rows[0].id,role:'smartboard'}),smartboard:{id:rows[0].id,nama:rows[0].nama}},'Smartboard terhubung')
}
export async function beranda(req,res) {
  const rows=await query(`SELECT s.id,s.nama,s.kode_room,s.template,s.status,s.jadwal,k.judul AS kuis,kl.nama AS kelas
    FROM sesi s JOIN kuis k ON k.id=s.kuis_id JOIN kelas kl ON kl.id=s.kelas_id
    WHERE s.guru_id=? AND s.status IN ('terjadwal','berlangsung') ORDER BY s.id DESC`,[req.smartboard.guru_id])
  berhasil(res,rows,'Daftar sesi smartboard')
}
