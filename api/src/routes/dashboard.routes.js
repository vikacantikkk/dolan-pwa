import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import { ringkasan } from '../controllers/dashboard.controller.js'

const router = Router()
router.use(authGuru)
router.get('/', asyncHandler(ringkasan))
export default router
