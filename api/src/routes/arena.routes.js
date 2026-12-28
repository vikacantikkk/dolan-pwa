import { Router } from 'express'
import { asyncHandler } from '../middleware/errorHandler.js'
import { authSmartboard } from '../middleware/authSmartboard.js'
import { pairing, beranda, detailSesi, mulaiSesi, petak, soal, jawabPetak } from '../controllers/arena.controller.js'

const router=Router()
router.post('/pairing',asyncHandler(pairing))
router.get('/beranda',authSmartboard,asyncHandler(beranda))
router.get('/sesi/:id',authSmartboard,asyncHandler(detailSesi))
router.post('/sesi/:id/mulai',authSmartboard,asyncHandler(mulaiSesi))
router.get('/sesi/:id/petak',authSmartboard,asyncHandler(petak))
router.get('/sesi/:id/soal',authSmartboard,asyncHandler(soal))
router.post('/sesi/:id/petak/:plotId/jawab',authSmartboard,asyncHandler(jawabPetak))
export default router
