import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Icon, type IconName } from './Icons'
import { Smartboard } from './Smartboard'
import { createPairing, readPairing } from './pairing'
import { QrCode } from './QrCode'
import { SuciWorkspace } from './dolan/SuciWorkspace'
import { api } from './services/api'
import './App.css'

type Page = 'beranda' | 'bank-soal' | 'sesi-game' | 'kelas-siswa' | 'laporan' | 'pengaturan' | 'smartboard'
type Profile = { name: string; email: string; subject: string; school: string }
type Preferences = { duration: string; mode: string; explanations: boolean; sound: boolean; shuffle: boolean; timeout: string; reminders: boolean }
type Board = { name: string; active: boolean }
const defaultProfile: Profile = { name: 'Rizka Zahra', email: 'rizka@sekolah.sch.id', subject: 'Matematika', school: 'SMA Nusantara' }
const defaultPrefs: Preferences = { duration: '30 detik', mode: 'Latihan', explanations: true, sound: true, shuffle: true, timeout: '30 menit', reminders: true }
function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const value: unknown = JSON.parse(raw)
    if (Array.isArray(fallback)) {
      if (!Array.isArray(value)) return fallback
      return value.filter((item: unknown) => item !== null && typeof item === 'object' &&
        typeof (item as Board).name === 'string' && typeof (item as Board).active === 'boolean') as T
    }
    if (fallback !== null && typeof fallback === 'object') {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return fallback
      const result = { ...fallback } as Record<string, unknown>
      const saved = value as Record<string, unknown>
      for (const field of Object.keys(result)) {
        if (typeof saved[field] === typeof result[field]) result[field] = saved[field]
      }
      return result as T
    }
    return typeof value === typeof fallback ? value as T : fallback
  } catch { return fallback }
}
function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => readStore(key, fallback))
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage may be unavailable */ } }, [key, value])
  return [value, setValue] as const
}
const nav: { label: string; icon: IconName; page: Page }[] = [
  { label: 'Beranda', icon: 'home', page: 'beranda' }, { label: 'Bank soal', icon: 'book', page: 'bank-soal' },
  { label: 'Sesi game', icon: 'game', page: 'sesi-game' }, { label: 'Kelas & siswa', icon: 'users', page: 'kelas-siswa' },
  { label: 'Laporan', icon: 'chart', page: 'laporan' }, { label: 'Pengaturan', icon: 'settings', page: 'pengaturan' },
  { label: 'Smartboard', icon: 'monitor', page: 'smartboard' },
]
const quizzes = ['Semua kuis', 'Pola Bilangan', 'Barisan & Deret', 'Aljabar Dasar']
const periods = ['November 2026', 'Oktober 2026', 'September 2026']
const levelNames = ['C1', 'C2', 'C3', 'C4', 'C5']
type ReportApi = { akurasi: number; jumlahJawaban: number; perBloom: { bloom: string; persenBenar: number; jumlahJawaban: number }[]; sesiSelesai: number; rataRataSkor: number; jumlahSiswa: number; siswaAktif: number; partisipasi: number; soalSulit: { teks: string; bloom: string; persenBenar: number }[]; siswaPerhatian: { nama: string; akurasi: number }[] }
function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map(n => n[0] || '').join('').toUpperCase() || 'G' }
function Brand() {
  return <div className="brand"><span className="brand-mark"><i/><i/><i/><i/></span><span>DOLAN<span className="brand-dot">.</span></span></div>
}
function Select({ label, value, options, onChange, icon }: { label: string; value: string; options: string[]; onChange: (v: string) => void; icon?: IconName }) {
  return <label className="field"><span>{label}</span><span className="select-wrap">{icon && <Icon name={icon} size={17}/>}<select value={value} onChange={e => onChange(e.target.value)}>{options.map(o => <option key={o}>{o}</option>)}</select><Icon name="chevron" size={16}/></span></label>
}
function Banner() {
  return <section className="insight-banner">
    <div className="banner-copy"><span className="banner-tag"><Icon name="spark" size={14}/> WAWASAN KELAS</span>
      <h2>Fokus pada kemampuan analisis</h2>
      <p>Akurasi mulai menurun di level C4. Tambahkan latihan analisis dan diskusi kelompok pada sesi berikutnya.</p>
    </div>
    <svg className="banner-art" viewBox="0 0 300 160" fill="none" aria-hidden="true">
      <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#91f5e3" stopOpacity=".4"/><stop offset="1" stopColor="#91f5e3" stopOpacity="0"/></linearGradient></defs>
      {[28,58,88,118,148].map(y => <path key={y} d={`M8 ${y}H295`} stroke="#fff" strokeOpacity=".12"/>)}
      {[28,68,108,148,188,228,268].map(x => <path key={x} d={`M${x} 12V155`} stroke="#fff" strokeOpacity=".1"/>)}
      <path d="M12 130 64 102 105 113 155 65 202 77 270 25V155H12Z" fill="url(#area)"/>
      <path d="m12 130 52-28 41 11 50-48 47 12 68-52" stroke="#91f5e3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      {[[64,102],[105,113],[155,65],[202,77],[270,25]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="4" fill="#c3fff1" stroke="#3987d9" strokeWidth="2"/>)}
    </svg>
  </section>
}
function Modal({ title, children, onClose, className = '' }: { title: string; children: ReactNode; onClose: () => void; className?: string }) {
  useEffect(() => { const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler) }, [onClose])
  return <div className="modal-backdrop" onMouseDown={onClose}><section className={`modal ${className}`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={e => e.stopPropagation()}><div className="modal-head"><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Tutup"><Icon name="close"/></button></div>{children}</section></div>
}
function Reports({ notify }: { notify: (s: string) => void }) {
  const [classOptions, setClassOptions] = useState<{ id: number; nama: string }[]>([])
  const [cls, setCls] = useState('')
  const [quiz, setQuiz] = useState(quizzes[0])
  const [period, setPeriod] = useState(periods[0])
  const [chartMode, setChartMode] = useState<'level' | 'trend'>('level')
  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null)
  const [remote, setRemote] = useState<ReportApi | null>(null)
  const [reportError, setReportError] = useState('')
  useEffect(() => { api<{ id: number; nama: string }[]>('/kelas').then(rows => { setClassOptions(rows); setCls(rows[0]?.nama || '') }).catch(error => setReportError(error instanceof Error ? error.message : 'Daftar kelas gagal dimuat.')) }, [])
  useEffect(() => {
    const selected = classOptions.find(item => item.nama === cls)
    if (!selected) return
    void api<ReportApi>(`/laporan/kelas/${selected.id}`).then(setRemote).catch(error => setReportError(error instanceof Error ? error.message : 'Laporan gagal dimuat.'))
  }, [classOptions, cls])
  const levels = levelNames.map(level => Number(remote?.perBloom.find(row => row.bloom === level)?.persenBenar) || 0)
  const report = { levels, sessions: remote?.sesiSelesai || 0, score: remote?.rataRataSkor || 0, participation: remote?.partisipasi || 0, hots: Math.round((levels[3] + levels[4]) / 2), students: (remote?.siswaPerhatian || []).map(item => ({ name: item.nama, score: Number(item.akurasi) || 0 })), questions: (remote?.soalSulit || []).map(item => ({ text: item.teks, level: item.bloom, rate: Number(item.persenBenar) || 0, distractor: '—' })) }
  const metrics: { label: string; value: string; detail: string; icon: IconName; tone: string }[] = [
    { label: 'Sesi dimainkan', value: String(report.sessions), detail: 'Sesi selesai', icon: 'game', tone: 'blue' },
    { label: 'Rata-rata skor', value: String(report.score), detail: 'Dari skala 100', icon: 'trend', tone: 'purple' },
    { label: 'Partisipasi', value: `${report.participation}%`, detail: 'Siswa aktif', icon: 'users', tone: 'teal' },
    { label: 'Akurasi HOTS', value: `${report.hots}%`, detail: report.hots < 60 ? 'Di bawah target 60%' : 'Mencapai target', icon: 'target', tone: 'orange' },
  ]
  function exportCsv() {
    const rows = [['Laporan DOLAN', cls, quiz, period], ['Sesi', 'Skor rata-rata', 'Partisipasi (%)', 'HOTS (%)'], [report.sessions, report.score, report.participation, report.hots], [], ['Level Bloom', 'Akurasi (%)'], ...levelNames.map((n,i) => [n,report.levels[i]])]
    const csv = '\ufeff' + rows.map(row => row.map(v => `"${String(v).replaceAll('"','""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a'); link.href = url; link.download = `Laporan-${cls.replaceAll(' ','-')}.csv`; link.click(); URL.revokeObjectURL(url)
    notify('Laporan CSV berhasil diunduh.')
  }
  const trend = [0, 0, 0, 0, report.score]
  const values = chartMode === 'level' ? report.levels : trend
  const labels = chartMode === 'level' ? levelNames : ['S1','S2','S3','S4','S5']
  return <>
    <div className="page-heading"><div><div className="eyebrow"><span/> ANALITIK PEMBELAJARAN</div><h1>Laporan</h1><p>Pantau capaian kelas dan perkembangan belajar siswa.</p></div>
      <div className="heading-actions"><button className="button secondary" title="Unduh CSV yang dapat dibuka di Excel" onClick={exportCsv}><Icon name="download" size={17}/> Ekspor Excel</button><button className="button primary" onClick={() => window.print()}><Icon name="file" size={17}/> Ekspor PDF</button></div>
    </div>
    <div className="filter-panel"><div className="filter-label"><span className="small-icon"><Icon name="filter" size={18}/></span><div><strong>Filter laporan</strong><small>Sesuaikan data</small></div></div>
      <div className="filter-fields"><Select label="Kelas" value={cls} options={classOptions.map(item => item.nama)} onChange={setCls}/><Select label="Kuis" value={quiz} options={quizzes} onChange={setQuiz}/><Select label="Periode" value={period} options={periods} onChange={setPeriod} icon="calendar"/></div>
    </div>
    {reportError && <p className="login-error" role="alert">{reportError}</p>}
    <Banner/>
    <section className="metrics" aria-label="Ringkasan laporan">{metrics.map(m => <article className="metric card" key={m.label}><span className={`metric-icon ${m.tone}`}><Icon name={m.icon} size={21}/></span><div className="metric-content"><span className="metric-label">{m.label}</span><strong>{m.value}</strong><small className={m.tone === 'orange' ? 'warning-text' : ''}>{m.detail}</small></div></article>)}</section>
    <div className="analytics-grid">
      <section className="card chart-card"><div className="card-heading"><div><div className="section-kicker">VISUALISASI</div><h2>{chartMode === 'level' ? 'Akurasi per level Bloom' : 'Tren skor sesi'}</h2><p>{chartMode === 'level' ? 'Persentase jawaban benar berdasarkan level kognitif.' : 'Rata-rata skor pada lima sesi terakhir.'}</p></div></div>
        <div className="chart-tabs" aria-label="Jenis grafik"><button className={chartMode === 'level' ? 'selected' : ''} onClick={() => setChartMode('level')}>Level Bloom</button><button className={chartMode === 'trend' ? 'selected' : ''} onClick={() => setChartMode('trend')}>Tren sesi</button></div>
        <div className="chart-area"><div className="axis">{[100,75,50,25,0].map(n => <span key={n}>{n}%</span>)}</div><div className="plot"><div className="grid-lines">{[0,1,2,3,4].map(n => <i key={n}/>)}</div>
          <div className="bars">{values.map((v,i) => <div className="bar-column" key={labels[i]}><div className={`bar ${chartMode === 'level' && i > 2 ? 'warm' : ''}`} style={{ height: `${v}%` }}><span>{v}%</span></div></div>)}</div>
        </div></div><div className="chart-labels"><span/>{labels.map(l => <span key={l}>{l}</span>)}</div>
        <div className="chart-note"><Icon name="spark" size={16}/><span>{chartMode === 'level' ? 'C4–C5 membutuhkan lebih banyak latihan.' : 'Pantau perubahan skor dari sesi ke sesi.'}</span></div>
      </section>
      <section className="card attention-card"><div className="section-kicker">TINDAK LANJUT</div><h2>Siswa perlu perhatian</h2><p className="muted">Prioritas berdasarkan hasil terakhir.</p>
        <div className="student-list">{report.students.map((s,i) => <div className="student" key={s.name}><span className={`student-avatar avatar-${i}`}>{initials(s.name)}</span><div className="student-info"><strong>{s.name}</strong><small>Akurasi jawaban kelas {cls}</small></div><span className="score-pill">{s.score || '—'}</span></div>)}{report.students.length === 0 && <p className="muted">Belum ada data siswa dari jawaban.</p>}</div>
      </section>
    </div>
    <section className="card questions-card"><div className="section-kicker">DETAIL SOAL</div><h2>Soal paling sulit</h2><p className="muted">Tinjau soal dengan persentase jawaban benar terendah.</p>
      <div className="table-scroll"><table><thead><tr><th>Soal</th><th>Bloom</th><th>Benar</th><th>Pengecoh terbanyak</th><th></th></tr></thead><tbody>{report.questions.map((q,i) => <tr key={q.text}><td>{q.text}</td><td><span className="level-pill">{q.level}</span></td><td>{q.rate}%</td><td>{q.distractor}</td><td><button className="text-button" onClick={() => setSelectedQuestion(i)}>Tinjau</button></td></tr>)}{report.questions.length === 0 && <tr><td colSpan={5} className="muted">Belum ada data soal yang dijawab.</td></tr>}</tbody></table></div>
    </section>
    {selectedQuestion !== null && report.questions[selectedQuestion] && <Modal title="Tinjau soal" onClose={() => setSelectedQuestion(null)}><p className="modal-question">{report.questions[selectedQuestion].text}</p><p className="muted">Level {report.questions[selectedQuestion].level} · {report.questions[selectedQuestion].rate}% benar</p><button className="button primary" onClick={() => setSelectedQuestion(null)}>Selesai</button></Modal>}
  </>
}

function Toggle({ label, detail, checked, onChange }: { label: string; detail: string; checked: boolean; onChange: () => void }) {
  return <div className="toggle-row"><div><strong>{label}</strong><small>{detail}</small></div><button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch ${checked ? 'on' : ''}`} onClick={onChange}><span/></button></div>
}
function Settings({ profile, saveProfile, prefs, savePrefs, boards, saveBoards, photo, savePhoto, notify }: {
  profile: Profile; saveProfile: (p: Profile) => Promise<void>; prefs: Preferences; savePrefs: (p: Preferences) => void;
  boards: Board[]; saveBoards: (b: Board[]) => void; photo: string; savePhoto: (p: string) => void; notify: (s: string) => void
}) {
  const [draft, setDraft] = useState(profile)
  const [modal, setModal] = useState<'disconnect' | 'password' | null>(null)
  const [pairing, setPairing] = useState(() => readPairing() ?? createPairing())
  const [now, setNow] = useState(Date.now)
  const [showConnect, setShowConnect] = useState(false)
  const [deviceName, setDeviceName] = useState('')
  const [enteredCode, setEnteredCode] = useState('')
  const [pairError, setPairError] = useState('')
  const [boardIndex, setBoardIndex] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now())
      const current = readPairing()
      if (current) setPairing(previous => previous.code === current.code ? previous : current)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])
  function updatePref<K extends keyof Preferences>(key: K, value: Preferences[K]) { savePrefs({ ...prefs, [key]: value }) }
  async function submitProfile(e: FormEvent) { e.preventDefault(); try { await saveProfile(draft); notify('Profil guru berhasil disimpan.') } catch (error) { notify(error instanceof Error ? error.message : 'Profil guru gagal disimpan.') } }
  function closeModal() { setModal(null) }
  async function connectDevice(e: FormEvent) {
    e.preventDefault()
    const current = readPairing()
    if (!current || enteredCode.trim().toUpperCase().replace('-', '') !== current.code.replace('-', '')) {
      setPairError('Kode tidak cocok atau kedaluwarsa. Periksa QR dan kode pasangan.')
      return
    }
    const name = deviceName.trim()
    if (!name) { setPairError('Masukkan nama perangkat.'); return }
    try { await api('/auth/pairing', { method: 'POST', body: JSON.stringify({ nama: name, kodePairing: current.code }) }) }
    catch (error) { setPairError(error instanceof Error ? error.message : 'Smartboard gagal dihubungkan ke backend.'); return }
    const index = boards.findIndex(b => b.name.toLowerCase() === name.toLowerCase())
    saveBoards(index < 0 ? [...boards, { name, active: true }] : boards.map((b,i) => i === index ? { ...b, active: true } : b))
    setShowConnect(false); setDeviceName(''); setEnteredCode(''); setPairError('')
    notify('Smartboard berhasil disimpan dan dihubungkan.')
  }
  return <>
    <div className="page-heading"><div><div className="eyebrow"><span/> PREFERENSI RUANG KERJA</div><h1>Pengaturan</h1><p>Kelola profil, smartboard, dan preferensi pembelajaran.</p></div></div>
    <div className="settings-layout"><div className="settings-main">
      <section className="card setting-card"><div className="setting-title"><span className="metric-icon blue"><Icon name="user"/></span><div><h2>Profil guru</h2><p className="muted">Informasi yang tampil di ruang kerja Anda.</p></div></div>
        <form onSubmit={submitProfile}><div className="photo-row"><span className="profile-avatar large">{photo ? <img src={photo} alt="Foto profil"/> : initials(draft.name)}</span><div><label className="button secondary upload">Ganti foto<input type="file" accept="image/*" onChange={e => {
          const file = e.target.files?.[0]; if (!file) return
          if (!file.type.startsWith('image/') || file.size > 1024 * 1024) { notify('Pilih gambar maksimal 1 MB.'); return }
          const reader = new FileReader(); reader.onload = () => { savePhoto(String(reader.result)); notify('Foto profil diperbarui.') }; reader.readAsDataURL(file)
        }}/></label><small>JPG, PNG atau gambar lain · maks. 1 MB</small></div></div>
        <div className="form-grid">{([['name','Nama lengkap'],['email','Email'],['subject','Mapel utama'],['school','Sekolah']] as const).map(([key,label]) => <label className="field" key={key}><span>{label}</span><input required type={key === 'email' ? 'email' : 'text'} value={draft[key]} onChange={e => setDraft({ ...draft, [key]: e.target.value })}/></label>)}</div>
        <div className="form-actions"><button className="button primary" type="submit"><Icon name="check" size={17}/> Simpan profil</button></div></form>
      </section>
      <section className="card setting-card smartboard-settings"><div className="setting-title split"><span className="metric-icon teal"><Icon name="monitor"/></span><div><h2>Smartboard</h2><p className="muted">QR pasangan dan daftar perangkat ruang kelas.</p></div><span className="device-count"><i className="status-dot"/> {boards.filter(b => b.active).length} terhubung</span></div>
        <div className="smartboard-settings-grid">
          <div className="pairing-qr-panel"><span className="pairing-label">QR PASANGAN</span><div className="settings-qr">{pairing.expires > now ? <QrCode value={pairing.code}/> : <Icon name="monitor" size={40}/>}</div><strong className="settings-pair-code">{pairing.expires > now ? pairing.code : 'Kedaluwarsa'}</strong><small>{pairing.expires > now ? `Berlaku ${Math.ceil((pairing.expires - now) / 1000)} detik` : 'Perbarui kode untuk memasangkan perangkat.'}</small><button className="button secondary" onClick={() => { setPairing(createPairing()); setNow(Date.now()); setPairError('') }}>Perbarui kode</button></div>
          <div className="device-panel"><h3>Perangkat smartboard</h3><p className="muted">Lihat nama layar dan status koneksinya.</p>
            <div className="board-list">{boards.length ? boards.map((b,i) => <div className="board-row" key={`${b.name}-${i}`}><span className="small-icon"><Icon name="monitor" size={19}/></span><div><strong>{b.name}</strong><small><i className={`status-dot ${b.active ? '' : 'offline'}`}/> {b.active ? 'Terhubung · Demo' : 'Terakhir digunakan'}</small></div><button className="button subtle" onClick={() => { setBoardIndex(i); setModal('disconnect') }}>Putuskan</button></div>) : <p className="muted">Belum ada smartboard terhubung.</p>}</div>
            {showConnect ? <form className="device-form" onSubmit={connectDevice}><label className="field"><span>Nama smartboard</span><input required value={deviceName} onChange={e => setDeviceName(e.target.value)} placeholder="Contoh: Smartboard ruang XI IPA 2"/></label><label className="field"><span>Kode pada QR</span><input required value={enteredCode} onChange={e => setEnteredCode(e.target.value)} placeholder="Contoh: ABC-234"/></label>{pairError && <p className="warning-text" role="alert">{pairError}</p>}<div className="pairing-actions"><button className="button primary" type="submit">Hubungkan</button><button className="button secondary" type="button" onClick={() => { setShowConnect(false); setPairError('') }}>Batal</button></div></form> : <button className="button primary connect-device" onClick={() => setShowConnect(true)}><Icon name="plus" size={17}/> Hubungkan smartboard</button>}
            <a className="device-screen-link" href="#smartboard"><Icon name="monitor" size={16}/> Lihat layar Smartboard</a>
            <small className="device-demo-note">Pemasangan perangkat menggunakan simulasi lokal.</small>
          </div>
        </div>
      </section>
      <section className="card setting-card"><div className="setting-title"><span className="metric-icon purple"><Icon name="sliders"/></span><div><h2>Preferensi game</h2><p className="muted">Atur konfigurasi default setiap sesi.</p></div></div>
        <div className="form-grid"><Select label="Durasi per soal" value={prefs.duration} options={['15 detik','30 detik','45 detik','60 detik']} onChange={v => updatePref('duration',v)}/><Select label="Mode default" value={prefs.mode} options={['Latihan','Kompetisi','Individu']} onChange={v => updatePref('mode',v)}/></div>
        <div className="toggle-list"><Toggle label="Tampilkan pembahasan" detail="Pembahasan muncul setelah jawaban dibuka." checked={prefs.explanations} onChange={() => updatePref('explanations',!prefs.explanations)}/>
        <Toggle label="Efek suara di smartboard" detail="Bunyi saat waktu habis atau jawaban dibuka." checked={prefs.sound} onChange={() => updatePref('sound',!prefs.sound)}/>
        <Toggle label="Acak opsi jawaban" detail="Urutan pilihan berbeda untuk setiap siswa." checked={prefs.shuffle} onChange={() => updatePref('shuffle',!prefs.shuffle)}/></div>
      </section>
      <section className="card setting-card"><div className="setting-title"><span className="metric-icon orange"><Icon name="shield"/></span><div><h2>Keamanan dan notifikasi</h2><p className="muted">Kelola sesi dan pengingat kelas.</p></div></div>
        <div className="security-field"><Select label="Keluar otomatis di smartboard" value={prefs.timeout} options={['15 menit','30 menit','60 menit']} onChange={v => updatePref('timeout',v)}/><button className="button secondary" onClick={() => setModal('password')}><Icon name="lock" size={16}/> Kata sandi</button></div>
        <div className="toggle-list"><Toggle label="Pengingat sebelum sesi" detail="Simpan preferensi notifikasi sesi terjadwal." checked={prefs.reminders} onChange={() => updatePref('reminders',!prefs.reminders)}/></div>
      </section>
    </div><aside className="settings-aside"><div className="settings-tip"><span className="tip-icon"><Icon name="spark" size={22}/></span><h3>Ruang kerja Anda</h3><p>Sesuaikan pengalaman mengajar agar setiap sesi lebih nyaman.</p></div><div className="card save-tip"><Icon name="shield" size={20}/><p>Preferensi tersimpan di browser ini secara otomatis.</p></div></aside></div>
    {modal === 'disconnect' && <Modal title="Putuskan smartboard?" onClose={closeModal}><p className="modal-question">{boards[boardIndex]?.name} akan dihapus dari daftar perangkat lokal.</p><button className="button primary" onClick={() => { saveBoards(boards.filter((_,i) => i !== boardIndex)); closeModal(); notify('Smartboard diputuskan.') }}>Putuskan</button></Modal>}
    {modal === 'password' && <Modal title="Keamanan akun" onClose={closeModal}><p className="modal-question">Perubahan kata sandi memerlukan layanan autentikasi. Demo ini menyimpan preferensi secara lokal dan belum memiliki layanan akun.</p><button className="button primary" onClick={closeModal}>Mengerti</button></Modal>}
  </>
}

function DashboardModule() {
  useEffect(() => { void import('./dolan/dashboard.js').then(module => module.mountDashboard()) }, [])
  return <div className="emi-dashboard"><div id="app"/><dialog id="modal" aria-labelledby="modal-title"><div id="modal-content"/></dialog><div id="toast" role="status" aria-live="polite"/></div>
}

function LoginScreen({ onLogin }: { onLogin: (email: string, password: string) => Promise<void> }) {
  const [email, setEmail] = useState('guru@dolan.test')
  const [password, setPassword] = useState('password123')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('')
    try { await onLogin(email, password) } catch (cause) { setError(cause instanceof Error ? cause.message : 'Login gagal.') } finally { setBusy(false) }
  }
  return <main className="login-screen"><form className="login-card" onSubmit={submit}><Brand/><span className="brand-caption">EDUCATION WORKSPACE</span><div className="login-heading"><div className="eyebrow"><span/> RUANG GURU</div><h1>Masuk ke DOLAN</h1><p>Masuk menggunakan akun guru yang terdaftar pada database.</p></div><label className="field"><span>Email</span><input type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required/></label><label className="field"><span>Kata sandi</span><input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required/></label>{error && <p className="login-error" role="alert">{error}</p>}<button className="button primary login-submit" disabled={busy}>{busy ? 'Memeriksa akun…' : 'Masuk'}</button></form></main>
}

function currentPage(): Page {
  const hash = window.location.hash.slice(1)
  return ['beranda','bank-soal','sesi-game','kelas-siswa','laporan','pengaturan','smartboard'].includes(hash) ? hash as Page : 'beranda'
}
function App() {
  const [page, setPage] = useState<Page>(currentPage)
  const [profile, setProfile] = useStored('dolan-profile', defaultProfile)
  const [token, setToken] = useState(() => sessionStorage.getItem('dolan-token') || '')
  const [authReady, setAuthReady] = useState(() => !sessionStorage.getItem('dolan-token'))
  const [prefs, setPrefs] = useStored('dolan-prefs', defaultPrefs)
  const [boards, setBoards] = useStored<Board[]>('dolan-boards', [{ name: 'Smartboard ruang XI IPA 2', active: true }, { name: 'Smartboard laboratorium', active: false }])
  const [photo, setPhoto] = useStored('dolan-photo', '')
  const [toast, setToast] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    if (!token) return
    let current = true
    api<{ nama: string; email: string; mapel: string | null; sekolah: string | null }>('/auth/me').then(guru => {
      if (current) setProfile({ name: guru.nama, email: guru.email, subject: guru.mapel || '', school: guru.sekolah || '' })
    }).catch(() => {
      if (current) { sessionStorage.removeItem('dolan-token'); setToken('') }
    }).finally(() => { if (current) setAuthReady(true) })
    return () => { current = false }
  }, [token, setProfile])
  useEffect(() => { const fn = () => setPage(currentPage()); window.addEventListener('hashchange',fn); return () => window.removeEventListener('hashchange',fn) }, [])
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 3200); return () => window.clearTimeout(timer) }, [toast])
  function navigate(p: Page) { setPage(p); if (window.location.hash !== `#${p}`) window.history.pushState(null, '', `#${p}`); setMenuOpen(false); window.scrollTo(0,0) }
  async function login(email: string, password: string) {
    const result = await api<{ token: string; guru: { nama: string; email: string; mapel: string | null; sekolah: string | null } }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
    sessionStorage.setItem('dolan-token', result.token); setToken(result.token)
    setProfile({ name: result.guru.nama, email: result.guru.email, subject: result.guru.mapel || '', school: result.guru.sekolah || '' })
    setAuthReady(true)
  }
  async function saveProfile(next: Profile) {
    const result = await api<{ nama: string; email: string; mapel: string | null; sekolah: string | null }>('/auth/me', { method: 'PUT', body: JSON.stringify({ nama: next.name, email: next.email, mapel: next.subject, sekolah: next.school }) })
    setProfile({ name: result.nama, email: result.email, subject: result.mapel || '', school: result.sekolah || '' })
  }
  function logout() { sessionStorage.removeItem('dolan-token'); setToken(''); setAuthReady(true); setMenuOpen(false) }
  const pageName: Record<Page, string> = { beranda: 'Beranda', 'bank-soal': 'Bank soal', 'sesi-game': 'Sesi game', 'kelas-siswa': 'Kelas & siswa', laporan: 'Laporan', pengaturan: 'Pengaturan', smartboard: 'Smartboard' }
  if (!authReady) return <main className="login-screen"><section className="login-card"><Brand/><p>Memeriksa sesi masuk…</p></section></main>
  if (!token) return <LoginScreen onLogin={login}/>
  if (page === 'smartboard') return <Smartboard profile={profile} onWeb={() => navigate('pengaturan')}/>
  return <div className="app-shell">
    {menuOpen && <button className="sidebar-scrim" aria-label="Tutup menu" onClick={() => setMenuOpen(false)}/>}
    <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
      <div className="brand-wrap"><Brand/><span className="brand-caption">EDUCATION WORKSPACE</span></div>
      <div className="nav-caption">RUANG KERJA</div><nav aria-label="Navigasi utama">{nav.map((n,i) => <div key={n.label}>{i === 4 && <div className="nav-caption second">ANALISIS & AKUN</div>}<button className={`nav-item ${n.page === page ? 'active' : ''}`} aria-label={n.label} disabled={!n.page} aria-current={n.page === page ? 'page' : undefined} onClick={() => n.page && navigate(n.page)}><Icon name={n.icon} size={20}/><span>{n.label}</span>{n.page === page && <i/>}</button></div>)}</nav>
      <div className="sidebar-bottom"><button className="sidebar-account" onClick={() => navigate('pengaturan')} aria-label="Buka profil guru"><span className="profile-avatar">{photo ? <img src={photo} alt=""/> : initials(profile.name)}</span><span className="sidebar-account-text"><small>Akun guru</small><strong>{profile.name}</strong><span>{profile.subject}</span></span><Icon name="chevron" size={16}/></button><button className="sidebar-logout" onClick={logout}>Keluar</button></div>
    </aside>
    <div className="workspace"><header className="topbar"><div className="breadcrumbs"><button className="menu-button icon-button" aria-label="Buka menu" onClick={() => setMenuOpen(true)}><Icon name="menu"/></button><span>Ruang guru</span><span className="crumb-divider">/</span><strong>{pageName[page]}</strong></div>
      <div className="top-actions"><span className="demo-badge"><i/> Mode demo</span><button className="account-button" onClick={() => navigate('pengaturan')} aria-label="Buka pengaturan profil"><span className="profile-avatar">{photo ? <img src={photo} alt=""/> : initials(profile.name)}</span><span className="account-text"><strong>{profile.name}</strong><small>Guru · {profile.subject}</small></span><Icon name="chevron" size={16}/></button></div>
    </header><main className="main-content">{page === 'laporan' ? <Reports notify={setToast}/> : page === 'pengaturan' ? <Settings profile={profile} saveProfile={saveProfile} prefs={prefs} savePrefs={setPrefs} boards={boards} saveBoards={setBoards} photo={photo} savePhoto={setPhoto} notify={setToast}/> : page === 'beranda' || page === 'bank-soal' ? <DashboardModule key={page}/> : <SuciWorkspace key={page} initialPage={page === 'sesi-game' ? 'Sesi game' : 'Kelas & siswa'}/>}</main></div>
    {toast && <div className="toast" role="status"><Icon name="check" size={17}/>{toast}</div>}
  </div>
}
export default App




