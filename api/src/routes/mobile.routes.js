import { Router } from 'express'
import { authSiswa } from '../middleware/authSiswa.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import * as c from '../controllers/mobile.controller.js'
const router=Router()
router.post('/masuk',asyncHandler(c.masuk))
router.use(authSiswa)
router.get('/beranda',asyncHandler(c.beranda)); router.post('/sesi/gabung',asyncHandler(c.gabung))
router.get('/latihan',asyncHandler(c.daftarLatihan)); router.post('/latihan/:kuisId/mulai',asyncHandler(c.mulaiLatihan))
router.post('/latihan/percobaan/:id/jawab',asyncHandler(c.jawab)); router.get('/latihan/percobaan/:id/hasil',asyncHandler(c.hasil))
router.get('/peringkat',asyncHandler(c.peringkat))
export default router
