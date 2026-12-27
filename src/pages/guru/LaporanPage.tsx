import { useEffect, useState } from 'react'
import { api } from '../../services/api'

type Kelas = { id: number; nama: string }
type BloomReport = { bloom: string; persenBenar: number; jumlahJawaban: number }
type ReportData = { akurasi: number; jumlahJawaban: number; perBloom: BloomReport[] }
type Sesi = { id: number; nama: string; kelas: string; kode_room: string; status: string }

export default function Laporan() {
  const [classes, setClasses] = useState<Kelas[]>([])
  const [classId, setClassId] = useState('')
  const [report, setReport] = useState<ReportData | null>(null)
  const [sessions, setSessions] = useState<Sesi[]>([])
  const [error, setError] = useState('')
  useEffect(() => {
    api<Kelas[]>('/kelas').then((rows) => { setClasses(rows); setClassId(String(rows[0]?.id || '')) }).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Kelas gagal dimuat.'))
    api<Sesi[]>('/sesi').then(setSessions).catch(() => setSessions([]))
  }, [])
  useEffect(() => {
    if (!classId) return
    api<ReportData>(`/laporan/kelas/${classId}`).then(setReport).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Laporan gagal dimuat.'))
  }, [classId])
  const bloom = report?.perBloom || []
  const accuracy = report?.jumlahJawaban ? `${Math.round(bloom.reduce((sum, row) => sum + Number(row.persenBenar) * Number(row.jumlahJawaban), 0) / report.jumlahJawaban)}%` : '—'
  return (
    <div className="feature-page">
      <div className="page-heading feature-heading"><div><h1>Laporan</h1><p>Pantau hasil belajar dan aktivitas siswa di kelas.</p></div><button className="small-button" onClick={() => window.print()}>Ekspor PDF</button></div>
      <section className="settings-card report-filters"><label>Kelas<select value={classId} onChange={(event) => setClassId(event.target.value)}>{classes.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}</select></label><label>Game<select defaultValue="Semua game"><option>Semua game</option><option>Speed Clash</option><option>Rebut Sawah</option></select></label><label>Periode<select defaultValue="Semua periode"><option>Semua periode</option></select></label></section>
      {error && <p role="alert" className="password-message">{error}</p>}
      <div className="report-stats"><article className="stat-card"><div><span>Level Bloom tercatat</span><strong>{bloom.length}</strong><small>Dihitung dari jawaban API</small></div></article><article className="stat-card"><div><span>Jawaban terkumpul</span><strong>{report?.jumlahJawaban || 0}</strong><small>Jawaban tersimpan di database</small></div></article><article className="stat-card"><div><span>Akurasi keseluruhan</span><strong>{accuracy}</strong><small>Berdasarkan jawaban tersimpan</small></div></article><article className="stat-card"><div><span>Soal HOTS</span><strong>{bloom.filter((row) => ['C4','C5','C6'].includes(row.bloom)).length}</strong><small>Level C4–C6 dengan jawaban</small></div></article></div>
      <div className="report-panels"><section className="settings-card"><div className="settings-card-heading"><div><h2>Akurasi pemahaman siswa</h2><p>Data API: persentase jawaban benar berdasarkan level kognitif.</p></div></div><div className="report-chart">{bloom.map(({ bloom: label, persenBenar, jumlahJawaban }) => <div className="chart-column" key={label}><span>{persenBenar}%</span><i className={['C4','C5','C6'].includes(label) ? 'orange' : 'blue'} style={{ height: `${Math.max(2, persenBenar)}%` }} /><small>{label}</small><small>{jumlahJawaban} jawaban</small></div>)}{bloom.length === 0 && <p>Belum ada data jawaban untuk kelas ini.</p>}</div></section><section className="settings-card"><div className="settings-card-heading"><div><h2>Ringkasan</h2><p>Laporan kelas diperbarui langsung dari database API.</p></div></div><div className="attention-row"><div><strong>{classes.find((item) => String(item.id) === classId)?.nama || 'Pilih kelas'}</strong><small>{report?.jumlahJawaban || 0} jawaban tercatat</small></div></div></section></div>
      <section className="settings-card report-results"><div className="settings-card-heading"><div><h2>Hasil paling baru</h2><p>Daftar sesi yang tersimpan di API.</p></div></div><div className="table-scroll"><table className="student-table"><thead><tr><th>Sesi game</th><th>Kelas</th><th>Room</th><th>Status</th></tr></thead><tbody>{sessions.map((item) => <tr key={item.id}><td>{item.nama}</td><td>{item.kelas}</td><td>{item.kode_room}</td><td>{item.status}</td></tr>)}{sessions.length === 0 && <tr><td colSpan={4}>Belum ada sesi tersimpan.</td></tr>}</tbody></table></div></section>
    </div>
  )
}
