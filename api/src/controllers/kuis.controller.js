import { query } from '../config/db.js'
import { berhasil, gagal } from '../middleware/errorHandler.js'
import * as Kuis from '../models/kuis.model.js'

export async function daftar(req, res) {
  const rows = await Kuis.daftarMilikGuru(req.guru.id)
  berhasil(res, rows)
}
export async function detail(req, res) {
  const rows = await Kuis.cariMilikGuru(req.params.id, req.guru.id)
  if (!rows.length) gagal(404, 'Kuis tidak ditemukan')
  const soal = await query('SELECT id, kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan FROM soal WHERE kuis_id = ? ORDER BY id', [req.params.id])
  for (const item of soal) item.opsi = await query('SELECT id, huruf, teks, is_kunci FROM opsi WHERE soal_id = ? ORDER BY huruf', [item.id])
  berhasil(res, { ...rows[0], soal })
}
export async function buat(req, res) {
  const { judul, mapel, bab = null, kelasSasaran = null, status = 'draf' } = req.body
  if (!String(judul || '').trim() || !String(mapel || '').trim()) gagal(400, 'Judul dan mapel wajib diisi')
  if (!['draf','siap'].includes(status)) gagal(400, 'Status kuis tidak valid')
  const result = await query('INSERT INTO kuis (guru_id, judul, mapel, bab, kelas_sasaran, status) VALUES (?, ?, ?, ?, ?, ?)', [req.guru.id, judul.trim(), mapel.trim(), bab, kelasSasaran, status])
  berhasil(res, { id: result.insertId, judul: judul.trim(), mapel: mapel.trim(), bab, kelasSasaran, status }, 'Kuis dibuat', 201)
}
export async function ubah(req, res) {
  const { judul, mapel, bab = null, kelasSasaran = null, status } = req.body
  if (!String(judul || '').trim() || !String(mapel || '').trim() || !['draf','siap'].includes(status)) gagal(400, 'Judul, mapel, dan status kuis wajib valid')
  const result = await query('UPDATE kuis SET judul = ?, mapel = ?, bab = ?, kelas_sasaran = ?, status = ? WHERE id = ? AND guru_id = ?', [judul.trim(), mapel.trim(), bab, kelasSasaran, status, req.params.id, req.guru.id])
  if (!result.affectedRows) gagal(404, 'Kuis tidak ditemukan')
  berhasil(res, { id: Number(req.params.id), judul: judul.trim(), mapel: mapel.trim(), bab, kelasSasaran, status }, 'Kuis diperbarui')
}
export async function hapus(req, res) {
  const result = await query('DELETE FROM kuis WHERE id = ? AND guru_id = ?', [req.params.id, req.guru.id])
  if (!result.affectedRows) gagal(404, 'Kuis tidak ditemukan')
  berhasil(res, { id: Number(req.params.id) }, 'Kuis dihapus')
}
