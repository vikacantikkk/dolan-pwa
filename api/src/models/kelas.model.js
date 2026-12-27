import { query } from '../config/db.js'
export const daftarMilikGuru = guruId => query('SELECT k.id,k.nama,k.tahun_ajaran,k.kode_gabung,g.mapel AS mata_pelajaran,(SELECT COUNT(*) FROM siswa s WHERE s.kelas_id=k.id) AS jumlah_siswa FROM kelas k LEFT JOIN guru g ON g.id=k.guru_id WHERE k.guru_id=? ORDER BY k.nama',[guruId])
export const cariMilikGuru = (id,guruId) => query('SELECT k.id,k.nama,k.tahun_ajaran,k.kode_gabung,g.mapel AS mata_pelajaran,(SELECT COUNT(*) FROM siswa s WHERE s.kelas_id=k.id) AS jumlah_siswa FROM kelas k LEFT JOIN guru g ON g.id=k.guru_id WHERE k.id=? AND k.guru_id=?',[id,guruId])
export const daftarSiswa = kelasId => query('SELECT id,kelas_id,nama,nis,tim_default,login_terakhir FROM siswa WHERE kelas_id=? ORDER BY nama',[kelasId])
