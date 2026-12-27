import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import { kelas } from '../controllers/laporan.controller.js'
const router=Router(); router.use(authGuru); router.get('/kelas/:id',asyncHandler(kelas))
export default router
