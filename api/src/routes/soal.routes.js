import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import * as c from '../controllers/soal.controller.js'
const router=Router(); router.use(authGuru)
router.post('/',asyncHandler(c.buat)); router.put('/:id',asyncHandler(c.ubah)); router.delete('/:id',asyncHandler(c.hapus))
export default router
