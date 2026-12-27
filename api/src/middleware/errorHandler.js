export class ApiError extends Error {
  constructor(status, pesan) {
    super(pesan)
    this.status = status
  }
}
export const gagal = (status, pesan) => { throw new ApiError(status, pesan) }
export const berhasil = (res, data, pesan = 'Berhasil', status = 200) => res.status(status).json({ data, pesan })
export function errorHandler(error, _req, res, _next) {
  if (error instanceof ApiError) return res.status(error.status).json({ data: null, pesan: error.message })
  if (Number.isInteger(error?.status) && error.status >= 400 && error.status < 500) return res.status(error.status).json({ data: null, pesan: error.message })
  if (error?.code === 'ER_DUP_ENTRY') return res.status(409).json({ data: null, pesan: 'Data dengan nilai tersebut sudah ada' })
  if (error?.code === 'ER_ROW_IS_REFERENCED_2' || error?.code === 'ER_ROW_IS_REFERENCED') return res.status(409).json({ data: null, pesan: 'Data masih dipakai oleh sesi atau data lain' })
  if (error?.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ data: null, pesan: 'Referensi data tidak ditemukan' })
  if (error?.type === 'entity.too.large') return res.status(413).json({ data: null, pesan: 'Ukuran request terlalu besar' })
  console.error(error)
  return res.status(500).json({ data: null, pesan: 'Terjadi kesalahan pada server' })
}
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
}
