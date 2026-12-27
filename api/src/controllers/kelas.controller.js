import { query } from '../config/db.js'
import { berhasil, gagal } from '../middleware/errorHandler.js'
import * as Kelas from '../models/kelas.model.js'

const code = () => 'KLS-' + Math.random().toString(36).slice(2,5).toUpperCase()
export async function daftar(req,res) { berhasil(res, await Kelas.daftarMilikGuru(req.guru.id)) }
export async function buat(req,res) {
  const { nama, tahunAjaran = null } = req.body
  if (!String(nama||'').trim() || nama.trim().length>40) gagal(400,'Nama kelas wajib diisi (maksimal 40 karakter)')
  let kode = code()
  for(let i=0;i<8;i++){ const found=await query('SELECT id FROM kelas WHERE kode_gabung=?',[kode]); if(!found.length) break; kode=code() }
  const result=await query('INSERT INTO kelas (guru_id,nama,tahun_ajaran,kode_gabung) VALUES (?,?,?,?)',[req.guru.id,nama.trim(),tahunAjaran,kode])
  berhasil(res,{id:result.insertId,nama:nama.trim(),tahunAjaran,kodeGabung:kode},'Kelas dibuat',201)
}
export async function ubah(req,res) {
 const {nama,tahunAjaran=null}=req.body
 if(!String(nama||'').trim()) gagal(400,'Nama kelas wajib diisi')
 const result=await query('UPDATE kelas SET nama=?,tahun_ajaran=? WHERE id=? AND guru_id=?',[nama.trim(),tahunAjaran,req.params.id,req.guru.id])
 if(!result.affectedRows) gagal(404,'Kelas tidak ditemukan')
 berhasil(res,{id:Number(req.params.id),nama:nama.trim(),tahunAjaran},'Kelas diperbarui')
}
export async function hapus(req,res) {
 const result=await query('DELETE FROM kelas WHERE id=? AND guru_id=?',[req.params.id,req.guru.id])
 if(!result.affectedRows) gagal(404,'Kelas tidak ditemukan')
 berhasil(res,{id:Number(req.params.id)},'Kelas dihapus')
}
export async function siswaKelas(req,res) {
 const owner=await Kelas.cariMilikGuru(req.params.id,req.guru.id); if(!owner.length) gagal(404,'Kelas tidak ditemukan')
 berhasil(res,await Kelas.daftarSiswa(req.params.id))
}
export async function tambahSiswa(req,res) {
 const {nama,nis,timDefault='A'}=req.body
 const owner=await query('SELECT id FROM kelas WHERE id=? AND guru_id=?',[req.params.id,req.guru.id]); if(!owner.length) gagal(404,'Kelas tidak ditemukan')
 if(!String(nama||'').trim()||!String(nis||'').trim()) gagal(400,'Nama dan NIS wajib diisi')
 if(!['A','B','C','D'].includes(timDefault)) gagal(400,'Tim default tidak valid')
 const result=await query('INSERT INTO siswa (kelas_id,nama,nis,tim_default) VALUES (?,?,?,?)',[req.params.id,nama.trim(),String(nis).trim(),timDefault])
 berhasil(res,{id:result.insertId,kelasId:Number(req.params.id),nama:nama.trim(),nis:String(nis).trim(),timDefault},'Siswa ditambahkan',201)
}
export async function ubahSiswa(req,res) {
 const {nama,nis,timDefault='A'}=req.body
 if(!String(nama||'').trim()||!String(nis||'').trim()||!['A','B','C','D'].includes(timDefault)) gagal(400,'Data siswa tidak valid')
 const result=await query('UPDATE siswa sw JOIN kelas k ON k.id=sw.kelas_id SET sw.nama=?,sw.nis=?,sw.tim_default=? WHERE sw.id=? AND k.guru_id=?',[nama.trim(),String(nis).trim(),timDefault,req.params.id,req.guru.id])
 if(!result.affectedRows) gagal(404,'Siswa tidak ditemukan')
 berhasil(res,{id:Number(req.params.id),nama:nama.trim(),nis:String(nis).trim(),timDefault},'Siswa diperbarui')
}
export async function hapusSiswa(req,res) {
 const result=await query('DELETE sw FROM siswa sw JOIN kelas k ON k.id=sw.kelas_id WHERE sw.id=? AND k.guru_id=?',[req.params.id,req.guru.id])
 if(!result.affectedRows) gagal(404,'Siswa tidak ditemukan')
 berhasil(res,{id:Number(req.params.id)},'Siswa dihapus')
}
export async function daftarSiswaGuru(req,res) {
 const rows=await query('SELECT s.id,s.kelas_id,s.nama,s.nis,s.tim_default,s.login_terakhir FROM siswa s JOIN kelas k ON k.id=s.kelas_id WHERE k.guru_id=? ORDER BY k.nama,s.nama',[req.guru.id])
 berhasil(res,rows)
}
export async function tambahSiswaGuru(req,res) {
 const {kelasId,nama,nis,timDefault='A'}=req.body
 if(!Number.isInteger(Number(kelasId))||!String(nama||'').trim()||!String(nis||'').trim()) gagal(400,'Kelas, nama, dan NIS wajib diisi')
 const tim=req.body.tim||timDefault
 if(!['A','B','C','D'].includes(tim)) gagal(400,'Tim default tidak valid')
 const owner=await query('SELECT id FROM kelas WHERE id=? AND guru_id=?',[kelasId,req.guru.id]); if(!owner.length) gagal(404,'Kelas tidak ditemukan')
 const result=await query('INSERT INTO siswa (kelas_id,nama,nis,tim_default) VALUES (?,?,?,?)',[kelasId,nama.trim(),String(nis).trim(),tim])
 berhasil(res,{id:result.insertId,kelas_id:Number(kelasId),nama:nama.trim(),nis:String(nis).trim(),tim_default:tim},'Siswa ditambahkan',201)
}
