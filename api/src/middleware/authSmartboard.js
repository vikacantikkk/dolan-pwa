import { verifyToken } from './token.js'
import { query } from '../config/db.js'

export async function authSmartboard(req, _res, next) {
  try {
    const header = req.get('authorization') || ''
    const token = verifyToken(header.startsWith('Bearer ') ? header.slice(7) : '')
    if (!token || token.role !== 'smartboard' || !Number.isInteger(token.id)) return next(Object.assign(new Error('Token smartboard tidak valid atau kedaluwarsa'), { status: 401 }))
    const rows = await query('SELECT id,nama,guru_id FROM smartboard WHERE id=?',[token.id])
    if (!rows.length) return next(Object.assign(new Error('Perangkat smartboard tidak ditemukan'), { status: 401 }))
    req.smartboard = rows[0]
    next()
  } catch (error) { next(error) }
}
