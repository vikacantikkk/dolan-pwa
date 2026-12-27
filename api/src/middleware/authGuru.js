import { verifyToken } from './token.js'
import { query } from '../config/db.js'
import * as Guru from '../models/guru.model.js'

function bearer(req) {
  const header = req.get('authorization') || ''
  return header.startsWith('Bearer ') ? header.slice(7) : ''
}
export async function authGuru(req, _res, next) {
  try {
    const token = verifyToken(bearer(req))
    if (!token || token.role !== 'guru' || !Number.isInteger(token.id)) {
      return next(Object.assign(new Error('Token guru tidak valid atau kedaluwarsa'), { status: 401 }))
    }
    const rows = await Guru.cariPublik(token.id)
    if (!rows.length) return next(Object.assign(new Error('Akun guru tidak ditemukan'), { status: 401 }))
    req.guru = rows[0]
    next()
  } catch (error) { next(error) }
}
export async function authSiswa(req, _res, next) {
  try {
    const token = verifyToken(bearer(req))
    if (!token || token.role !== 'siswa' || !Number.isInteger(token.id)) {
      return next(Object.assign(new Error('Token siswa tidak valid atau kedaluwarsa'), { status: 401 }))
    }
    const rows = await query('SELECT sw.id, sw.nama, sw.nis, sw.tim_default, sw.kelas_id, k.nama AS kelas, k.guru_id FROM siswa sw JOIN kelas k ON k.id = sw.kelas_id WHERE sw.id = ?', [token.id])
    if (!rows.length) return next(Object.assign(new Error('Akun siswa tidak ditemukan'), { status: 401 }))
    req.siswa = rows[0]
    next()
  } catch (error) { next(error) }
}
