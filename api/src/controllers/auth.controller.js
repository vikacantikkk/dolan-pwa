import bcrypt from 'bcryptjs'
import { query } from '../config/db.js'
import { signToken } from '../middleware/token.js'
import { berhasil, gagal } from '../middleware/errorHandler.js'
import * as Guru from '../models/guru.model.js'

export async function login(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase()
  const password = String(req.body.password || '')
  if (!email || !password) gagal(400, 'Email dan kata sandi wajib diisi')
  const rows = await Guru.cariDenganEmail(email)
  const guru = rows[0]
  if (!guru || !await bcrypt.compare(password, guru.password_hash)) gagal(401, 'Email atau kata sandi salah')
  const { password_hash: _hash, ...profil } = guru
  berhasil(res, { token: signToken({ id: guru.id, role: 'guru' }), guru: profil }, 'Berhasil masuk')
}
export async function pairing(req, res) {
  const nama = String(req.body.nama || '').trim()
  const kodePairing = String(req.body.kodePairing || '').trim().toUpperCase()
  if (!nama || nama.length > 80) gagal(400, 'Nama smartboard wajib diisi (maksimal 80 karakter)')
  if (!/^[A-Z0-9-]{4,10}$/.test(kodePairing)) gagal(400, 'Kode pairing tidak valid')
  const rows = await query('SELECT id FROM smartboard WHERE guru_id = ? AND kode_pairing = ? LIMIT 1', [req.guru.id, kodePairing])
  if (rows.length) {
    await query('UPDATE smartboard SET nama = ?, terakhir_aktif = NOW() WHERE id = ?', [nama, rows[0].id])
    return berhasil(res, { id: rows[0].id, nama, kodePairing, terhubung: true }, 'Smartboard terhubung')
  }
  const result = await query('INSERT INTO smartboard (guru_id, nama, kode_pairing, terakhir_aktif) VALUES (?, ?, ?, NOW())', [req.guru.id, nama, kodePairing])
  berhasil(res, { id: result.insertId, nama, kodePairing, terhubung: true }, 'Smartboard terhubung', 201)
}

export async function profil(_req, res) {
  const rows = await Guru.cariPublik(_req.guru.id)
  berhasil(res, rows[0], 'Profil guru')
}

export async function ubahProfil(req, res) {
  const nama = String(req.body.nama || '').trim()
  const email = String(req.body.email || '').trim().toLowerCase()
  const mapel = String(req.body.mapel || '').trim()
  const sekolah = String(req.body.sekolah || '').trim()
  if (!nama || nama.length > 100) gagal(400, 'Nama wajib diisi (maksimal 100 karakter)')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) gagal(400, 'Email tidak valid')
  if (mapel.length > 60 || sekolah.length > 120) gagal(400, 'Mapel atau sekolah terlalu panjang')
  await query('UPDATE guru SET nama=?, email=?, mapel=?, sekolah=? WHERE id=?', [nama, email, mapel || null, sekolah || null, req.guru.id])
  const rows = await Guru.cariPublik(req.guru.id)
  berhasil(res, rows[0], 'Profil guru diperbarui')
}

export async function daftarSmartboard(req, res) {
  const rows = await query('SELECT id, nama, kode_pairing AS kodePairing, terakhir_aktif AS terakhirAktif FROM smartboard WHERE guru_id=? ORDER BY id DESC', [req.guru.id])
  berhasil(res, rows)
}

export async function hapusSmartboard(req, res) {
  const result = await query('DELETE FROM smartboard WHERE id=? AND guru_id=?', [req.params.id, req.guru.id])
  if (!result.affectedRows) gagal(404, 'Smartboard tidak ditemukan')
  berhasil(res, { id: Number(req.params.id) }, 'Smartboard diputuskan')
}
