import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'
import './suci.css'

type Page = 'Beranda' | 'Sesi game' | 'Kelas & siswa'
type Student = { name: string; code: string; color: string; points: number }
type ApiClass = { id: number; nama: string; kode_gabung?: string }
type ApiStudent = { id: number; nama: string; nis: string; tim_default?: string; poin?: number }
type ApiQuiz = { id: number; judul: string; mapel: string; status: string }
type ApiSession = { id: number; nama: string; kuis: string; kelas: string; kode_room: string; status: string; template: string }
const studentColors = ['mint','lavender','peach','blue','pink']
export function SuciWorkspace({ initialPage }: { initialPage: Page }) {
  const [page, setPage] = useState<Page>(initialPage)
  const [students, setStudents] = useState<Student[]>([])
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [showSessionForm, setShowSessionForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [sessionName, setSessionName] = useState('Speed Clash')
  const [sessionTemplate, setSessionTemplate] = useState('speed_clash')
  const [sessionQuizzes, setSessionQuizzes] = useState<ApiQuiz[]>([])
  const [selectedQuiz, setSelectedQuiz] = useState('')
  const [sessionList, setSessionList] = useState<ApiSession[]>([])
  const [toast, setToast] = useState('')
  const [activeClass, setActiveClass] = useState<ApiClass | null>(null)
  const [apiStudents, setApiStudents] = useState<ApiStudent[]>([])
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const loadClass = useCallback(async () => {
    const rows = await api<ApiClass[]>('/kelas')
    const chosen = rows[0] || null
    setActiveClass(chosen)
    if (!chosen) { setApiStudents([]); setStudents([]); return }
    const members = await api<ApiStudent[]>(`/kelas/${chosen.id}/siswa`)
    setApiStudents(members)
    setStudents(members.map((s,i) => ({name:s.nama,code:s.nama.split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase(),color:studentColors[i%studentColors.length],points:Number(s.poin)||0})))
  }, [])
  const loadSessions = useCallback(async () => {
    const [rows, quizzes] = await Promise.all([api<ApiSession[]>('/sesi'), api<ApiQuiz[]>('/kuis')])
    setSessionList(rows)
    setSessionQuizzes(quizzes)
    setSelectedQuiz(current => current || String(quizzes[0]?.id || ''))
  }, [])
  useEffect(() => { void Promise.resolve().then(loadClass).catch(error => notify(error instanceof Error ? error.message : 'Data kelas gagal dimuat.')) }, [loadClass])
  useEffect(() => { if (page === 'Sesi game') void Promise.resolve().then(loadSessions).catch(error => notify(error instanceof Error ? error.message : 'Sesi gagal dimuat.')) }, [page, loadSessions])
  const filtered = useMemo(() => students.filter((s) => s.name.toLowerCase().includes(query.toLowerCase())), [students, query])
  const addStudent = async () => {
    const name = newName.trim()
    if (!name) return
    if (!activeClass) { notify('Buat kelas terlebih dahulu di database.'); return }
    try {
      const nis = `DOL${Date.now().toString().slice(-8)}`
      await api(`/kelas/${activeClass.id}/siswa`,{method:'POST',body:JSON.stringify({nama:name,nis,timDefault:'A'})})
      await loadClass()
    } catch (error) { notify(error instanceof Error ? error.message : 'Siswa gagal ditambahkan.'); return }
    setNewName(''); setShowAdd(false); notify(`${name} ditambahkan ke kelas`)
  }
  async function createSession() {
    if (!activeClass || !selectedQuiz) { notify('Kelas dan kuis perlu tersedia sebelum membuat sesi.'); return }
    try {
      await api('/sesi',{method:'POST',body:JSON.stringify({kuisId:Number(selectedQuiz),kelasId:activeClass.id,nama:sessionName.trim()||'Sesi kelas',template:sessionTemplate,mode:'arena',jumlahSoal:10,status:'draf'})})
      await loadSessions(); setShowSessionForm(false); notify('Sesi berhasil disimpan ke backend.')
    } catch(error) { notify(error instanceof Error ? error.message : 'Sesi gagal dibuat.') }
  }

  return <div className="suci-pages">
      {page === 'Beranda' && <section className="dashboard">
        <div className="hero-card"><div className="hero-copy"><span className="pill pale">✦ BELAJAR BARENG, MAIN BARENG</span><h2>Ubah bab jadi<br />arena kelas.</h2><p>Buat sesi game dan ajak seluruh kelas belajar dengan cara yang seru.</p><button className="primary" onClick={() => setPage('Sesi game')}>Buat sesi game <span>→</span></button></div><div className="tile-art" aria-hidden="true"><div className="tile t1">A</div><div className="tile t2">B</div><div className="tile t3">C</div><div className="tile star">★</div><div className="tile t4">D</div></div></div>
        <div className="stats-grid"><article className="stat-card"><span className="stat-icon orange">▤</span><div><small>Total siswa</small><strong>{students.length} siswa</strong><div className="mini-track"><i style={{ width: '78%' }} /></div><small className="muted">Kelas 7A</small></div></article><article className="stat-card"><span className="stat-icon teal">✓</span><div><small>Sesi selesai</small><strong>12 sesi</strong><div className="mini-track"><i className="teal-line" style={{ width: '62%' }} /></div><small className="muted">Bulan ini</small></div></article><article className="stat-card"><span className="stat-icon blue">☆</span><div><small>Rata-rata kelas</small><strong>82 <em>/ 100</em></strong><div className="mini-track"><i className="blue-line" style={{ width: '82%' }} /></div><small className="muted">Nilai kuis</small></div></article></div>
        <div className="dashboard-columns"><section className="panel sessions-panel"><div className="panel-heading"><div><span className="eyebrow">LANJUTKAN BELAJAR</span><h3>Sesi terbaru</h3></div><button className="text-button" onClick={() => setPage('Sesi game')}>Lihat semua →</button></div><div className="session-row"><span className="session-symbol peach">SC</span><div className="session-info"><strong>Speed Clash · Pecahan</strong><small>Matematika · Bab 2 · Kemarin</small></div><span className="status done">Selesai</span><button className="row-arrow" onClick={() => setPage('Sesi game')}>→</button></div><div className="session-row"><span className="session-symbol lilac">TG</span><div className="session-info"><strong>Territory Grid · Aljabar</strong><small>Matematika · Bab 3 · 2 hari lalu</small></div><span className="status done">Selesai</span><button className="row-arrow" onClick={() => setPage('Sesi game')}>→</button></div><div className="session-row"><span className="session-symbol aqua">QB</span><div className="session-info"><strong>Quiz Blitz · Geometri</strong><small>Matematika · Bab 4 · 5 hari lalu</small></div><span className="status done">Selesai</span><button className="row-arrow" onClick={() => setPage('Sesi game')}>→</button></div></section>
        <section className="panel class-panel"><div className="panel-heading"><div><span className="eyebrow">RINGKASAN KELAS</span><h3>Siswa teraktif</h3></div><button className="text-button" onClick={() => setPage('Kelas & siswa')}>Kelola →</button></div>{students.slice(0, 3).map((student, index) => <div className="leader-row" key={student.code + student.name}><span className="rank">0{index + 1}</span><span className={`student-avatar ${student.color}`}>{student.code}</span><strong>{student.name}</strong><span className="points">{student.points} <small>pt</small></span></div>)}<button className="outline full" onClick={() => setPage('Kelas & siswa')}>Lihat semua siswa</button></section></div>
        </section>}
      {page === 'Sesi game' && <section className="page-wrap"><div className="page-intro"><div><span className="eyebrow">BELAJAR DENGAN CARA BARU</span><h2>Sesi game kelas</h2><p>Mulai permainan untuk mengajak siswa berlatih bersama.</p></div><button className="primary" onClick={() => setShowSessionForm(true)}>＋ Buat sesi game</button></div><div className="session-banner"><div className="session-banner-icon">✦</div><div><span className="eyebrow">SESI TERSIMPAN</span><h3>{activeClass?.nama || 'Pilih kelas'} · ruang belajar</h3><p>{sessionList.length} sesi tersimpan di backend.</p></div></div><div className="panel"><div className="panel-heading"><div><span className="eyebrow">RIWAYAT KELAS</span><h3>Sesi sebelumnya</h3></div><span className="muted">{sessionList.length} sesi</span></div>{sessionList.map((item,i) => <div className="session-row" key={item.id}><span className={`session-symbol ${['peach','lilac','aqua'][i%3]}`}>{item.template==='rebut_sawah'?'RS':'SC'}</span><div className="session-info"><strong>{item.nama}</strong><small>{item.kuis} · {item.kelas} · Room {item.kode_room}</small></div><span className={`status ${item.status==='selesai'?'done':''}`}>{item.status}</span>{item.template==='rebut_sawah' ? <button className="primary" onClick={() => { sessionStorage.setItem('dolan-open-rebut-sawah',String(item.id)); window.location.hash='smartboard' }}>Buka Rebut Sawah</button> : <button className="outline small" onClick={() => notify(`Room ${item.kode_room}`)}>Room</button>}</div>)}{sessionList.length===0 && <div className="empty-state">Belum ada sesi tersimpan.</div>}</div></section>}
      {page === 'Kelas & siswa' && <section className="page-wrap"><div className="page-intro"><div><span className="eyebrow">KELAS AKTIF</span><h2>{activeClass?.nama || 'Belum ada kelas'}</h2><p>Kelola daftar siswa dan pantau perkembangan mereka.</p></div><button className="primary" onClick={() => setShowAdd(true)}>＋ Tambah siswa</button></div><div className="class-summary"><div><span className="stat-icon blue">♧</span><div><small>Jumlah siswa</small><strong>{students.length} siswa</strong></div></div><div><span className="stat-icon teal">↗</span><div><small>Rata-rata poin</small><strong>{students.length ? Math.round(students.reduce((sum, s) => sum + s.points, 0) / students.length) : 0} pt</strong></div></div><button className="outline" onClick={() => activeClass?.kode_gabung && navigator.clipboard.writeText(activeClass.kode_gabung).then(()=>notify(`Kode kelas ${activeClass.kode_gabung} disalin`))}>Salin kode kelas</button></div><div className="panel student-panel"><div className="panel-heading"><div><span className="eyebrow">DAFTAR KELAS</span><h3>Siswa <span className="count-badge">{students.length}</span></h3></div><label className="search-box"><span>⌕</span><input aria-label="Cari siswa" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama siswa..." /></label></div><div className="table-head"><span>SISWA</span><span>POIN</span><span>AKSI</span></div>{filtered.map((student) => <div className="student-table-row" key={student.name}><span className={`student-avatar ${student.color}`}>{student.code}</span><strong>{student.name}</strong><span className="points">{student.points} <small>pt</small></span><button className="row-arrow" aria-label={`Hapus ${student.name}`} onClick={async () => { const row=apiStudents.find(s=>s.nama===student.name); if(!row)return; try{await api(`/siswa/${row.id}`,{method:'DELETE'});await loadClass();notify(`${student.name} dihapus dari kelas`)}catch(error){notify(error instanceof Error?error.message:'Siswa gagal dihapus.')} }}>Hapus</button></div>)}{filtered.length === 0 && <div className="empty-state">Siswa tidak ditemukan.</div>}</div></section>}

    {showAdd && <div className="modal-backdrop" onClick={() => setShowAdd(false)}><div className="modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setShowAdd(false)}>×</button><span className="eyebrow">KELAS 7A</span><h3>Tambah siswa</h3><p>Masukkan nama siswa yang ingin ditambahkan ke kelas.</p><label className="field-label" htmlFor="student-name">Nama siswa</label><input id="student-name" className="text-input" autoFocus value={newName} onChange={(event) => setNewName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addStudent() }} placeholder="Contoh: Naila Putri" /><div className="modal-actions"><button className="outline" onClick={() => setShowAdd(false)}>Batal</button><button className="primary" onClick={addStudent}>Tambah siswa</button></div></div></div>}
    {showSessionForm && <div className="modal-backdrop" onClick={() => setShowSessionForm(false)}><div className="modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setShowSessionForm(false)}>×</button><span className="eyebrow">SESI BARU</span><h3>Buat sesi game</h3><label className="field-label" htmlFor="session-name">Nama sesi</label><input id="session-name" className="text-input" value={sessionName} onChange={(event) => setSessionName(event.target.value)} required/><label className="field-label" htmlFor="session-quiz">Kuis</label><select id="session-quiz" className="text-input" value={selectedQuiz} onChange={(event) => setSelectedQuiz(event.target.value)}>{sessionQuizzes.map(item => <option key={item.id} value={item.id}>{item.judul} · {item.mapel}</option>)}</select><label className="field-label" htmlFor="session-template">Template</label><select id="session-template" className="text-input" value={sessionTemplate} onChange={(event) => setSessionTemplate(event.target.value)}><option value="speed_clash">Speed Clash</option><option value="rebut_sawah">Rebut Sawah</option></select><p className="muted">Kelas: {activeClass?.nama || 'Belum ada kelas'}</p><div className="modal-actions"><button className="outline" onClick={() => setShowSessionForm(false)}>Batal</button><button className="primary" onClick={() => void createSession()} disabled={!activeClass || !sessionQuizzes.length}>Simpan sesi</button></div></div></div>}
    {toast && <div className="toast">✓ &nbsp;{toast}</div>}
  </div>
}

