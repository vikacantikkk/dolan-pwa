import { query } from '../config/db.js'
import { berhasil } from '../middleware/errorHandler.js'

export async function ringkasan(req, res) {
  const id = req.guru.id
  const rows = await query(`SELECT
    (SELECT COUNT(*) FROM soal s JOIN kuis k ON k.id=s.kuis_id WHERE k.guru_id=?) AS total_soal,
    (SELECT COUNT(*) FROM soal s JOIN kuis k ON k.id=s.kuis_id WHERE k.guru_id=? AND k.status='siap') AS soal_siap,
    (SELECT COUNT(*) FROM soal s JOIN kuis k ON k.id=s.kuis_id WHERE k.guru_id=? AND s.bloom IN ('C4','C5','C6')) AS soal_hots,
    (SELECT COUNT(*) FROM kuis WHERE guru_id=?) AS jumlah_kuis,
    (SELECT COUNT(*) FROM kelas WHERE guru_id=?) AS jumlah_kelas,
    (SELECT COUNT(*) FROM siswa s JOIN kelas k ON k.id=s.kelas_id WHERE k.guru_id=?) AS jumlah_siswa,
    (SELECT COUNT(*) FROM sesi WHERE guru_id=? AND status='berlangsung') AS sesi_aktif`,
  [id,id,id,id,id,id,id])
  berhasil(res, rows[0], 'Ringkasan dashboard')
}
