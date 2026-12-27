import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import * as c from '../controllers/kelas.controller.js'
const router=Router(); router.use(authGuru)
router.get('/',asyncHandler(c.daftarSiswaGuru)); router.post('/',asyncHandler(c.tambahSiswaGuru))
router.put('/:id',asyncHandler(c.ubahSiswa)); router.delete('/:id',asyncHandler(c.hapusSiswa))
export default router
