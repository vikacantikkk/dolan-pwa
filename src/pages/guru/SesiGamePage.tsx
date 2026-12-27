import { useEffect, useState } from 'react'
import { api } from '../../services/api'

type Sesi = { id: number; nama: string; kode_room: string; status: string; template: string; kelas: string; kuis: string }
export default function SesiGamePage({ onCreate }: { onCreate(): void }) {
  const [sessions,setSessions] = useState<Sesi[]>([])
  const [error,setError] = useState('')
  useEffect(() => { api<Sesi[]>('/sesi').then(setSessions).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Sesi gagal dimuat.')) }, [])
  return <div className="feature-page"><div className="page-heading feature-heading"><div><h1>Sesi game</h1><p>Atur sesi permainan untuk kelas.</p></div><button className="primary-button" onClick={onCreate}>+ Buat sesi</button></div>{error && <p role="alert" className="auth-error">{error}</p>}<section className="settings-card"><div className="table-scroll"><table className="student-table"><thead><tr><th>Nama sesi</th><th>Kuis</th><th>Kelas</th><th>Room</th><th>Status</th></tr></thead><tbody>{sessions.map((item) => <tr key={item.id}><td>{item.nama}</td><td>{item.kuis}</td><td>{item.kelas}</td><td>{item.kode_room}</td><td>{item.status}</td></tr>)}{sessions.length===0 && <tr><td colSpan={5}>Belum ada sesi.</td></tr>}</tbody></table></div></section></div>
}
