import { Router } from 'express'
import { asyncHandler } from '../middleware/errorHandler.js'
import { login, pairing, profil, ubahProfil, daftarSmartboard, hapusSmartboard } from '../controllers/auth.controller.js'
import { authGuru } from '../middleware/authGuru.js'
const router=Router()
router.post('/login',asyncHandler(login))
router.get('/me',authGuru,asyncHandler(profil))
router.put('/me',authGuru,asyncHandler(ubahProfil))
router.get('/smartboard',authGuru,asyncHandler(daftarSmartboard))
router.delete('/smartboard/:id',authGuru,asyncHandler(hapusSmartboard))
router.post('/pairing',authGuru,asyncHandler(pairing))
export default router
