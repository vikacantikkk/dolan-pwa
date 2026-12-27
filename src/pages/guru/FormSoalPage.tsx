import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../../services/api'

type Kuis = { id: number; judul: string }
export default function FormSoalPage() {
  const [kuis, setKuis] = useState<Kuis[]>([])
  const [kuisId, setKuisId] = useState('')
  const [teks, setTeks] = useState('')
  const [opsi, setOpsi] = useState(['', '', '', ''])
  const [kunci, setKunci] = useState(0)
  const [pesan, setPesan] = useState('')
  const [params] = useSearchParams()
  const navigate = useNavigate()
  useEffect(() => { api<Kuis[]>('/kuis').then((rows) => { setKuis(rows); setKuisId(params.get('kuisId') || String(rows[0]?.id || '')) }).catch((e: unknown) => setPesan(e instanceof Error ? e.message : 'Kuis gagal dimuat.')) }, [params])
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setPesan('')
    try {
      await api('/soal', { method: 'POST', body: JSON.stringify({ kuisId: Number(kuisId), tipe: 'pilihan_ganda', teks, bloom: 'C1', kesulitan: 'mudah', durasiDetik: 30, opsi: opsi.map((value, index) => ({ teks: value, kunci: index === kunci })) }) })
      navigate('/guru/bank-soal')
    } catch (e) { setPesan(e instanceof Error ? e.message : 'Soal gagal disimpan.') }
  }
  return <div className="feature-page"><div className="page-heading"><div><h1>Tambah soal</h1><p>Soal dan opsinya disimpan melalui API DOLAN.</p></div></div><form className="settings-card soal-form" onSubmit={submit}><label>Kuis<select value={kuisId} onChange={(e) => setKuisId(e.target.value)} required>{kuis.map((item) => <option key={item.id} value={item.id}>{item.judul}</option>)}</select></label><label>Pertanyaan<textarea value={teks} onChange={(e) => setTeks(e.target.value)} required /></label>{opsi.map((value,index) => <label key={index}>Opsi {String.fromCharCode(65+index)}<input value={value} onChange={(e) => setOpsi((current) => current.map((item,i) => i===index ? e.target.value : item))} required={index<2} /></label>)}<label>Kunci jawaban<select value={kunci} onChange={(e) => setKunci(Number(e.target.value))}>{opsi.map((_,index) => <option key={index} value={index}>{String.fromCharCode(65+index)}</option>)}</select></label>{pesan && <p role="alert" className="auth-error">{pesan}</p>}<button className="primary-button" type="submit" disabled={!kuis.length}>Simpan soal</button></form></div>
}
