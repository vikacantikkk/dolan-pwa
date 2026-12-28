import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import * as c from '../controllers/sesi.controller.js'
const router=Router(); router.use(authGuru)
router.get('/',asyncHandler(c.daftar)); router.post('/',asyncHandler(c.buat))
router.get('/:id/soal',asyncHandler(c.soal)); router.get('/:id/petak',asyncHandler(c.petak)); router.post('/:id/petak/:plotId/jawab',asyncHandler(c.jawabPetak)); router.get('/:id',asyncHandler(c.detail))
router.post('/:id/mulai',asyncHandler(c.mulai)); router.put('/:id',asyncHandler(c.ubah)); router.delete('/:id',asyncHandler(c.hapus))
export default router
