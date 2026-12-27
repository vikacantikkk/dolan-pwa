import { query } from '../config/db.js'
export const cariMasuk = (kodeKelas,nis) => query('SELECT sw.id,sw.nama,sw.nis,sw.tim_default,sw.kelas_id,k.nama AS kelas FROM siswa sw JOIN kelas k ON k.id=sw.kelas_id WHERE k.kode_gabung=? AND sw.nis=?',[kodeKelas,nis])
export const cariMilikGuru = (id,guruId) => query('SELECT sw.id,sw.nama,sw.nis,sw.tim_default,sw.kelas_id FROM siswa sw JOIN kelas k ON k.id=sw.kelas_id WHERE sw.id=? AND k.guru_id=?',[id,guruId])
