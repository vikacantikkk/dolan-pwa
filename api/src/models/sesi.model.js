import { query } from '../config/db.js'
export const cariDenganKodeRoom = kodeRoom => query('SELECT id,guru_id,kelas_id,kuis_id,status FROM sesi WHERE kode_room=?',[kodeRoom])
export const cariMilikGuru = (id,guruId) => query('SELECT id,guru_id,kuis_id,kelas_id,nama,kode_room,status FROM sesi WHERE id=? AND guru_id=?',[id,guruId])
