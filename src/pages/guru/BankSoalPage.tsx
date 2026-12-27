import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../services/api'

type Kuis = { id: number; judul: string; mapel: string; bab: string; status: 'draf' | 'siap' }
export default function BankSoalPage() {
  const [kuis, setKuis] = useState<Kuis[]>([])
  const [error, setError] = useState('')
  const navigate = useNavigate()
  useEffect(() => { api<Kuis[]>('/kuis').then(setKuis).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Kuis gagal dimuat.')) }, [])
  return <div className="feature-page"><div className="page-heading feature-heading"><div><h1>Bank soal</h1><p>Kuis dan kumpulan soal yang dibuat guru.</p></div><button className="primary-button" onClick={() => navigate('/guru/soal/baru')}>+ Buat soal</button></div>
    {error && <p role="alert" className="auth-error">{error}</p>}
    <div className="game-list">{kuis.map((item) => <article className="game-card" key={item.id}><div className="game-icon quiz">QZ</div><div className="game-info"><h3>{item.judul}</h3><p>{item.mapel || 'Tanpa mata pelajaran'} · {item.bab || 'Tanpa bab'}</p><span className="tag turquoise">{item.status}</span></div><button className="small-button" onClick={() => navigate(`/guru/soal/baru?kuisId=${item.id}`)}>Tambah soal</button></article>)}{kuis.length === 0 && !error && <p>Belum ada kuis. Buat data kuis lewat API atau seed dahulu.</p>}</div>
  </div>
}
