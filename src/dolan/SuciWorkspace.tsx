import { useMemo, useState } from 'react'
import './suci.css'

type Page = 'Beranda' | 'Sesi game' | 'Kelas & siswa'
type Student = { name: string; code: string; color: string; points: number }
const initialStudents: Student[] = [
  { name: 'Alya Putri', code: 'AP', color: 'mint', points: 240 },
  { name: 'Bima Pratama', code: 'BP', color: 'lavender', points: 210 },
  { name: 'Citra Lestari', code: 'CL', color: 'peach', points: 185 },
  { name: 'Daffa Ramadhan', code: 'DR', color: 'blue', points: 160 },
  { name: 'Nadia Safitri', code: 'NS', color: 'pink', points: 145 },
]
const navItems: { label: string; icon: string; page?: Page }[] = [
  { label: 'Beranda', icon: '⌂' },
  { label: 'Bank soal', icon: '☷' },
  { label: 'Sesi game', icon: '▣', page: 'Sesi game' },
  { label: 'Kelas & siswa', icon: '♧', page: 'Kelas & siswa' },
  { label: 'Laporan', icon: '▥' },
  { label: 'Pengaturan', icon: '⚙' },
]

export function SuciWorkspace({ initialPage, onNavigate }: { initialPage: Page; onNavigate: (page: 'beranda' | 'bank-soal' | 'laporan' | 'pengaturan') => void }) {
  const [page, setPage] = useState<Page>(initialPage)
  const [students, setStudents] = useState(initialStudents)
  const [session, setSession] = useState<'idle' | 'live' | 'ended'>('idle')
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [toast, setToast] = useState('')
  const filtered = useMemo(() => students.filter((s) => s.name.toLowerCase().includes(query.toLowerCase())), [students, query])
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const addStudent = () => {
    const name = newName.trim()
    if (!name) return
    const code = name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
    setStudents((current) => [...current, { name, code, color: 'mint', points: 0 }])
    setNewName(''); setShowAdd(false); notify(`${name} ditambahkan ke kelas`)
  }

  return <div className="suci-pages"><div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span><span>ASALink<br /><b>Arena</b></span></div>
      <nav aria-label="Navigasi utama">{navItems.map((item) => <button key={item.label} className={`nav-item ${page === item.page ? 'active' : ''}`} onClick={() => item.page ? setPage(item.page) : item.label === 'Beranda' ? onNavigate('beranda') : item.label === 'Bank soal' ? onNavigate('bank-soal') : item.label === 'Laporan' ? onNavigate('laporan') : item.label === 'Pengaturan' ? onNavigate('pengaturan') : undefined}><span>{item.icon}</span>{item.label}</button>)}</nav>
      <div className="sidebar-bottom"><div className="teacher-avatar">RG</div><div><strong>Rizki Guru</strong><small>Matematika</small></div><button className="dots" aria-label="Menu akun">···</button></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div><span className="eyebrow">KELAS 7A <i>•</i> SEMESTER GANJIL</span><h1>{page === 'Beranda' ? 'Selamat pagi, Rizki Guru!' : page}</h1></div><div className="top-actions"><button className="icon-button" aria-label="Notifikasi" onClick={() => notify('Semua notifikasi sudah dibaca')}>♧<span className="notification-dot" /></button><div className="top-avatar">RG</div></div></header>
      {page === 'Beranda' && <section className="dashboard">
        <div className="hero-card"><div className="hero-copy"><span className="pill pale">✦ BELAJAR BARENG, MAIN BARENG</span><h2>Ubah bab jadi<br />arena kelas.</h2><p>Buat sesi game dan ajak seluruh kelas belajar dengan cara yang seru.</p><button className="primary" onClick={() => setPage('Sesi game')}>Buat sesi game <span>→</span></button></div><div className="tile-art" aria-hidden="true"><div className="tile t1">A</div><div className="tile t2">B</div><div className="tile t3">C</div><div className="tile star">★</div><div className="tile t4">D</div></div></div>
        <div className="stats-grid"><article className="stat-card"><span className="stat-icon orange">▤</span><div><small>Total siswa</small><strong>{students.length} siswa</strong><div className="mini-track"><i style={{ width: '78%' }} /></div><small className="muted">Kelas 7A</small></div></article><article className="stat-card"><span className="stat-icon teal">✓</span><div><small>Sesi selesai</small><strong>12 sesi</strong><div className="mini-track"><i className="teal-line" style={{ width: '62%' }} /></div><small className="muted">Bulan ini</small></div></article><article className="stat-card"><span className="stat-icon blue">☆</span><div><small>Rata-rata kelas</small><strong>82 <em>/ 100</em></strong><div className="mini-track"><i className="blue-line" style={{ width: '82%' }} /></div><small className="muted">Nilai kuis</small></div></article></div>
        <div className="dashboard-columns"><section className="panel sessions-panel"><div className="panel-heading"><div><span className="eyebrow">LANJUTKAN BELAJAR</span><h3>Sesi terbaru</h3></div><button className="text-button" onClick={() => setPage('Sesi game')}>Lihat semua →</button></div><div className="session-row"><span className="session-symbol peach">SC</span><div className="session-info"><strong>Speed Clash · Pecahan</strong><small>Matematika · Bab 2 · Kemarin</small></div><span className="status done">Selesai</span><button className="row-arrow" onClick={() => setPage('Sesi game')}>→</button></div><div className="session-row"><span className="session-symbol lilac">TG</span><div className="session-info"><strong>Territory Grid · Aljabar</strong><small>Matematika · Bab 3 · 2 hari lalu</small></div><span className="status done">Selesai</span><button className="row-arrow" onClick={() => setPage('Sesi game')}>→</button></div><div className="session-row"><span className="session-symbol aqua">QB</span><div className="session-info"><strong>Quiz Blitz · Geometri</strong><small>Matematika · Bab 4 · 5 hari lalu</small></div><span className="status done">Selesai</span><button className="row-arrow" onClick={() => setPage('Sesi game')}>→</button></div></section>
        <section className="panel class-panel"><div className="panel-heading"><div><span className="eyebrow">RINGKASAN KELAS</span><h3>Siswa teraktif</h3></div><button className="text-button" onClick={() => setPage('Kelas & siswa')}>Kelola →</button></div>{students.slice(0, 3).map((student, index) => <div className="leader-row" key={student.code + student.name}><span className="rank">0{index + 1}</span><span className={`student-avatar ${student.color}`}>{student.code}</span><strong>{student.name}</strong><span className="points">{student.points} <small>pt</small></span></div>)}<button className="outline full" onClick={() => setPage('Kelas & siswa')}>Lihat semua siswa</button></section></div>
        </section>}
      {page === 'Sesi game' && <section className="page-wrap"><div className="page-intro"><div><span className="eyebrow">BELAJAR DENGAN CARA BARU</span><h2>Sesi game kelas</h2><p>Mulai permainan untuk mengajak siswa berlatih bersama.</p></div><button className="primary" onClick={() => { setSession('live'); notify('Sesi baru berhasil dimulai') }}>＋ Buat sesi game</button></div><div className="session-banner"><div className="session-banner-icon">{session === 'live' ? '◉' : '✦'}</div><div><span className="eyebrow">{session === 'live' ? 'SESI SEDANG BERLANGSUNG' : 'SIAP UNTUK DIMULAI'}</span><h3>{session === 'live' ? 'Speed Clash · Barisan dan Deret' : 'Siapkan arena belajar kelasmu'}</h3><p>{session === 'live' ? `Kode sesi: ARENA7A · ${students.length} siswa diundang` : 'Pilih permainan dan materi, lalu bagikan kode sesi kepada siswa.'}</p></div>{session === 'live' && <button className="outline" onClick={() => { setSession('ended'); notify('Sesi telah diakhiri') }}>Akhiri sesi</button>}</div><div className="panel"><div className="panel-heading"><div><span className="eyebrow">RIWAYAT KELAS</span><h3>Sesi sebelumnya</h3></div><span className="muted">3 sesi</span></div>{['Speed Clash · Pecahan', 'Territory Grid · Aljabar', 'Quiz Blitz · Geometri'].map((name, i) => <div className="session-row" key={name}><span className={`session-symbol ${['peach', 'lilac', 'aqua'][i]}`}>{['SC', 'TG', 'QB'][i]}</span><div className="session-info"><strong>{name}</strong><small>{['Matematika · Bab 2 · Kemarin', 'Matematika · Bab 3 · 2 hari lalu', 'Matematika · Bab 4 · 5 hari lalu'][i]}</small></div><span className="status done">Selesai</span><button className="outline small" onClick={() => notify(`Ringkasan ${name} siap dibuka`)}>Ringkasan</button></div>)}</div></section>}
      {page === 'Kelas & siswa' && <section className="page-wrap"><div className="page-intro"><div><span className="eyebrow">KELAS AKTIF</span><h2>Kelas 7A</h2><p>Kelola daftar siswa dan pantau perkembangan mereka.</p></div><button className="primary" onClick={() => setShowAdd(true)}>＋ Tambah siswa</button></div><div className="class-summary"><div><span className="stat-icon blue">♧</span><div><small>Jumlah siswa</small><strong>{students.length} siswa</strong></div></div><div><span className="stat-icon teal">↗</span><div><small>Rata-rata poin</small><strong>{Math.round(students.reduce((sum, s) => sum + s.points, 0) / students.length)} pt</strong></div></div><button className="outline" onClick={() => notify('Kode kelas 7A: KELAS7A')}>Salin kode kelas</button></div><div className="panel student-panel"><div className="panel-heading"><div><span className="eyebrow">DAFTAR KELAS</span><h3>Siswa <span className="count-badge">{students.length}</span></h3></div><label className="search-box"><span>⌕</span><input aria-label="Cari siswa" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama siswa..." /></label></div><div className="table-head"><span>SISWA</span><span>POIN</span><span>AKSI</span></div>{filtered.map((student) => <div className="student-table-row" key={student.name}><span className={`student-avatar ${student.color}`}>{student.code}</span><strong>{student.name}</strong><span className="points">{student.points} <small>pt</small></span><button className="row-arrow" aria-label={`Opsi ${student.name}`} onClick={() => { setStudents((current) => current.filter((s) => s.name !== student.name)); notify(`${student.name} dihapus dari kelas`) }}>Hapus</button></div>)}{filtered.length === 0 && <div className="empty-state">Siswa tidak ditemukan.</div>}</div></section>}
      <footer><span>ASALINK ARENA <i>•</i> RUANG BELAJAR YANG SERU</span><span>SEMANGAT BELAJAR HARI INI ✦</span></footer>
    </main>
    {showAdd && <div className="modal-backdrop" onClick={() => setShowAdd(false)}><div className="modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setShowAdd(false)}>×</button><span className="eyebrow">KELAS 7A</span><h3>Tambah siswa</h3><p>Masukkan nama siswa yang ingin ditambahkan ke kelas.</p><label className="field-label" htmlFor="student-name">Nama siswa</label><input id="student-name" className="text-input" autoFocus value={newName} onChange={(event) => setNewName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addStudent() }} placeholder="Contoh: Naila Putri" /><div className="modal-actions"><button className="outline" onClick={() => setShowAdd(false)}>Batal</button><button className="primary" onClick={addStudent}>Tambah siswa</button></div></div></div>}
    {toast && <div className="toast">✓ &nbsp;{toast}</div>}
  </div></div>
}

