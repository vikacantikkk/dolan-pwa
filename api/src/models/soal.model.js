import { query } from '../config/db.js'
export const daftarOpsi = soalId => query('SELECT id,huruf,teks,is_kunci FROM opsi WHERE soal_id=? ORDER BY huruf',[soalId])
export const cariMilikGuru = soalId => query('SELECT s.id,s.kuis_id FROM soal s JOIN kuis k ON k.id=s.kuis_id WHERE s.id=?',[soalId])
