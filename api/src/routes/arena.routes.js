import { Router } from 'express'
import { asyncHandler } from '../middleware/errorHandler.js'
import { authSmartboard } from '../middleware/authSmartboard.js'
import { pairing, beranda } from '../controllers/arena.controller.js'

const router=Router()
router.post('/pairing',asyncHandler(pairing))
router.get('/beranda',authSmartboard,asyncHandler(beranda))
export default router
