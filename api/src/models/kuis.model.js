import { query } from '../config/db.js'
export const daftarMilikGuru = guruId => query('SELECT id,guru_id,judul,mapel,bab,kelas_sasaran,status,created_at FROM kuis WHERE guru_id=? ORDER BY created_at DESC',[guruId])
export const cariMilikGuru = (id,guruId) => query('SELECT id,guru_id,judul,mapel,bab,kelas_sasaran,status,created_at FROM kuis WHERE id=? AND guru_id=?',[id,guruId])
