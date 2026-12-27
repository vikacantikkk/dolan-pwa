import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import * as c from '../controllers/kelas.controller.js'
const router=Router(); router.use(authGuru)
router.get('/',asyncHandler(c.daftar)); router.post('/',asyncHandler(c.buat))
router.get('/:id/siswa',asyncHandler(c.siswaKelas)); router.post('/:id/siswa',asyncHandler(c.tambahSiswa))
router.put('/:id',asyncHandler(c.ubah)); router.delete('/:id',asyncHandler(c.hapus))
export default router
