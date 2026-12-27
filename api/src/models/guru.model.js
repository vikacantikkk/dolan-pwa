import { query } from '../config/db.js'
export const cariDenganEmail = email => query('SELECT id,nama,email,password_hash,mapel,sekolah FROM guru WHERE email=? LIMIT 1',[email])
export const cariPublik = id => query('SELECT id,nama,email,mapel,sekolah FROM guru WHERE id=?',[id])
