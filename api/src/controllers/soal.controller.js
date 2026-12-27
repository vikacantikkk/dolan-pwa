import { query } from '../config/db.js'
import { berhasil, gagal } from '../middleware/errorHandler.js'

const levels = ['C1','C2','C3','C4','C5','C6']
const types = ['pilihan_ganda','benar_salah','isian']
function validOptions(tipe, opsi) {
  if (!Array.isArray(opsi)) return false
  const min = tipe === 'isian' ? 1 : 2
  const max = tipe === 'isian' ? 1 : tipe === 'benar_salah' ? 2 : 4
  return opsi.length >= min && opsi.length <= max &&
    opsi.filter(option => option?.kunci === true).length === 1 &&
    opsi.every(option => typeof option?.teks === 'string' && option.teks.trim().length > 0 && option.teks.trim().length <= 255)
}
export async function buat(req, res) {
  const { kuisId, tipe, teks, bloom, kesulitan = 'sedang', durasiDetik = 30, pembahasan = null, opsi = [] } = req.body
  if (!Number.isInteger(Number(kuisId)) || !String(teks || '').trim()) gagal(400, 'Kuis dan teks soal wajib diisi')
  if (!types.includes(tipe) || !levels.includes(bloom)) gagal(400, 'Tipe soal atau level Bloom tidak valid')
  if (!['mudah','sedang','sulit'].includes(kesulitan) || !Number.isInteger(durasiDetik) || durasiDetik < 5 || durasiDetik > 600) gagal(400, 'Kesulitan atau durasi soal tidak valid')
  const owner = await query('SELECT id FROM kuis WHERE id = ? AND guru_id = ?', [kuisId, req.guru.id])
  if (!owner.length) gagal(404, 'Kuis tidak ditemukan')
  if (!validOptions(tipe, opsi)) gagal(400, tipe === 'isian' ? 'Soal isian harus memiliki satu jawaban benar maksimal 255 karakter' : 'Jumlah opsi tidak valid dan harus ada tepat satu kunci jawaban')
  const conn = await (await import('../config/db.js')).pool.getConnection()
  try {
    await conn.beginTransaction()
    const [created] = await conn.execute('INSERT INTO soal (kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan) VALUES (?, ?, ?, ?, ?, ?, ?)', [kuisId, tipe, teks.trim(), bloom, kesulitan, durasiDetik, pembahasan])
    for (const [i, option] of opsi.entries()) {
      if (!String(option.teks || '').trim()) gagal(400, 'Teks setiap opsi wajib diisi')
      await conn.execute('INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES (?, ?, ?, ?)', [created.insertId, String.fromCharCode(65 + i), option.teks.trim(), option.kunci ? 1 : 0])
    }
    await conn.commit()
    berhasil(res, { id: created.insertId, kuisId: Number(kuisId), tipe, teks: teks.trim(), bloom, kesulitan, durasiDetik, pembahasan, opsi: opsi.map((o,i) => ({ huruf: String.fromCharCode(65+i), teks: o.teks.trim(), isKunci: Boolean(o.kunci) })) }, 'Soal tersimpan', 201)
  } catch (error) { await conn.rollback(); throw error } finally { conn.release() }
}
export async function ubah(req, res) {
  const { teks, tipe, bloom, kesulitan = 'sedang', durasiDetik = 30, pembahasan = null, opsi = [] } = req.body
  if (!String(teks || '').trim() || !types.includes(tipe) || !levels.includes(bloom)) gagal(400, 'Teks, tipe, dan Bloom wajib valid')
  if (!validOptions(tipe, opsi)) gagal(400, tipe === 'isian' ? 'Soal isian harus memiliki satu jawaban benar maksimal 255 karakter' : 'Jumlah opsi tidak valid dan harus ada tepat satu kunci jawaban')
  if (!['mudah','sedang','sulit'].includes(kesulitan) || !Number.isInteger(durasiDetik) || durasiDetik < 5 || durasiDetik > 600) gagal(400, 'Kesulitan atau durasi soal tidak valid')
  const owner = await query('SELECT s.id FROM soal s JOIN kuis k ON k.id=s.kuis_id WHERE s.id=? AND k.guru_id=?', [req.params.id, req.guru.id])
  if (!owner.length) gagal(404, 'Soal tidak ditemukan')
  const conn = await (await import('../config/db.js')).pool.getConnection()
  try {
    await conn.beginTransaction()
    await conn.execute('UPDATE soal SET teks=?, tipe=?, bloom=?, kesulitan=?, durasi_detik=?, pembahasan=? WHERE id=?', [teks.trim(), tipe, bloom, kesulitan, durasiDetik, pembahasan, req.params.id])
    await conn.execute('DELETE FROM opsi WHERE soal_id=?', [req.params.id])
    for (const [i,o] of opsi.entries()) await conn.execute('INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES (?, ?, ?, ?)', [req.params.id, String.fromCharCode(65+i), o.teks.trim(), o.kunci ? 1 : 0])
    await conn.commit()
    berhasil(res, { id: Number(req.params.id), teks: teks.trim(), tipe, bloom, opsi: opsi.map((o,i) => ({ huruf: String.fromCharCode(65+i), teks:o.teks, isKunci:Boolean(o.kunci) })) }, 'Soal diperbarui')
  } catch (error) { await conn.rollback(); throw error } finally { conn.release() }
}
export async function hapus(req, res) {
  const result = await query('DELETE s FROM soal s JOIN kuis k ON k.id=s.kuis_id WHERE s.id=? AND k.guru_id=?', [req.params.id, req.guru.id])
  if (!result.affectedRows) gagal(404, 'Soal tidak ditemukan')
  berhasil(res, { id:Number(req.params.id) }, 'Soal dihapus')
}
