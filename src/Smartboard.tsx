import { useEffect, useState, type FormEvent } from 'react'
import { Icon } from './Icons'
import { QrCode } from './QrCode'
import { createPairing, readPairing } from './pairing'
import { api } from './services/api'
import './Smartboard.css'

type Profile = { name: string; email: string; subject: string }
type Session = { id:number; nama:string; kuis:string; kelas:string; kode_room:string; status:string; template:string; mode:string; jumlah_soal:number }
type Plot = { id:number; baris:number; kolom:number; nilai:number; timPemilik:string|null }
type QuizQuestion = { id:number; teks:string; opsi:{id:number;huruf:string;teks:string;is_kunci:number}[] }
const teams = { A:{name:'Tim Komering',color:'#a8b5ff'}, B:{name:'Tim Ogan',color:'#ffb45f'}, C:{name:'Tim Lematang',color:'#54dfd0'}, D:{name:'Tim Musi',color:'#f39bc8'} }
function BoardBrand() {
  return <div className="board-brand"><span>D</span><strong>DOLAN <b>Arena</b></strong></div>
}
export function Smartboard({ profile, onWeb }: { profile: Profile; onWeb: () => void }) {
  const [screen, setScreen] = useState<'login' | 'dashboard' | 'session'>(() => sessionStorage.getItem('dolan-open-rebut-sawah') ? 'dashboard' : 'login')
  const [pairing, setPairing] = useState(() => readPairing() ?? createPairing())
  const [now, setNow] = useState(Date.now)
  const [email, setEmail] = useState(profile.email)
  const [password, setPassword] = useState('')
  const [cls, setCls] = useState('XI IPA 2')
  const [answer, setAnswer] = useState<number | null>(null)
  const [sessionsFromApi, setSessionsFromApi] = useState<Session[]>([])
  const [activeGame, setActiveGame] = useState<Session|null>(null)
  const [plots, setPlots] = useState<Plot[]>([])
  const [gameQuestions, setGameQuestions] = useState<QuizQuestion[]>([])
  const [selectedPlot, setSelectedPlot] = useState<Plot|null>(null)
  const [gameError, setGameError] = useState('')
  const [gameLoading, setGameLoading] = useState(false)
  useEffect(() => {
    if (screen !== 'dashboard') return
    void api<Session[]>('/sesi').then(setSessionsFromApi).catch(error => setGameError(error instanceof Error ? error.message : 'Sesi tidak dapat dimuat.'))
  }, [screen])
  async function openRebutSawah(session: Session) {
    setGameLoading(true); setGameError(''); setSelectedPlot(null)
    try {
      if (session.status === 'draf' || session.status === 'terjadwal') await api(`/sesi/${session.id}/mulai`, { method:'POST' })
      const [detail, board, questions] = await Promise.all([
        api<Session>(`/sesi/${session.id}`),
        api<Plot[]>(`/sesi/${session.id}/petak`),
        api<QuizQuestion[]>(`/sesi/${session.id}/soal`),
      ])
      setActiveGame(detail); setCls(detail.kelas); setPlots(board); setGameQuestions(questions); setScreen('session')
    } catch (error) { setGameError(error instanceof Error ? error.message : 'Sesi Rebut Sawah gagal dibuka.') }
    finally { setGameLoading(false) }
  }
  const launchRequested = sessionStorage.getItem('dolan-open-rebut-sawah')
  useEffect(() => {
    if (screen !== 'dashboard' || !launchRequested) return
    const requestedId = Number(launchRequested)
    const match = sessionsFromApi.find(item => item.id === requestedId && item.template === 'rebut_sawah')
    if (match) { sessionStorage.removeItem('dolan-open-rebut-sawah'); void Promise.resolve().then(() => openRebutSawah(match)) }
  }, [screen, sessionsFromApi, launchRequested])
  useEffect(() => {
    if (screen !== 'login') return
    const timer = window.setInterval(() => {
      setNow(Date.now())
      const next = readPairing() ?? createPairing()
      setPairing(previous => previous?.code === next?.code ? previous : next)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [screen])
  function login(e: FormEvent) { e.preventDefault(); setPassword(''); setScreen('dashboard') }
  function logout() { setPassword(''); setPairing(readPairing() ?? createPairing()); setScreen('login') }
  return <div className="board-app">
    <header className="board-header"><BoardBrand/><div className="board-header-right"><span className="board-demo"><i/> Smartboard · Demo</span>{screen !== 'login' && <span className="board-header-user">{profile.name}</span>}<button className="board-outline" onClick={onWeb}>Dashboard web</button></div></header>
    <main className="board-main">
      {screen === 'login' && <>
        <div className="board-intro"><div className="board-eyebrow"><Icon name="monitor" size={16}/> SMARTBOARD GURU</div><h1>Masuk sebagai guru</h1><p>Hubungkan akun untuk menampilkan sesi pembelajaran di layar kelas.</p></div>
        <div className="board-login-grid"><section className="board-panel pairing-panel"><div className="pairing-content"><div className="qr-frame"><QrCode value={pairing.code}/></div><div><span className="board-label">KODE PASANGAN</span><h2>Hubungkan smartboard</h2><p>Buka Pengaturan web guru, lalu pilih Hubungkan smartboard. Cocokkan kode yang tampil di layar ini.</p><div className="pair-code">{pairing.code}</div><small>Berlaku {Math.max(0, Math.ceil((pairing.expires - now) / 1000))} detik</small></div></div>
          <div className="pair-footer"><Icon name="shield" size={17}/> Pemasangan demo pada browser yang sama.</div>
        </section>
        <section className="board-panel login-panel"><h2>Masuk dengan akun</h2><p>Gunakan akun guru untuk melanjutkan.</p><form onSubmit={login}><label>Email guru<input type="email" required value={email} onChange={e => setEmail(e.target.value)}/></label><label>Kata sandi demo<input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Isi kata sandi demo"/></label><small>Mode demo menerima kata sandi apa pun dan tidak menyimpannya.</small><button className="board-primary" type="submit">Masuk ke Smartboard <Icon name="chevron" size={17}/></button></form></section></div>
      </>}
      {screen === 'dashboard' && <>
        <div className="board-intro"><div className="board-eyebrow"><Icon name="game" size={17}/> RUANG SMARTBOARD</div><h1>Selamat datang, siap main?</h1><p>Sesi yang disiapkan guru tersedia untuk ditampilkan di kelas.</p></div>
        <div className="board-dashboard-grid"><section className="board-panel"><div className="board-section-head"><h2>Sesi siap dimainkan</h2><span className="board-count">{sessionsFromApi.length} sesi</span></div>{gameError && <p className="board-error">{gameError}</p>}<div className="session-list">{sessionsFromApi.map(s => <article className="session-row" key={s.id}><span className={`session-icon ${s.template==='rebut_sawah'?'lavender':'amber'}`}>{s.template==='rebut_sawah'?'RS':'SC'}</span><div><h3>{s.nama}</h3><p>{s.kuis} · {s.kelas} · {s.jumlah_soal} soal · {s.status}</p></div>{s.template==='rebut_sawah' ? <button className="board-primary" disabled={gameLoading} onClick={() => void openRebutSawah(s)}>{gameLoading?'Memuat…':'Buka Rebut Sawah'}</button> : <button className="board-outline" onClick={() => setGameError('Template ini tersedia di layar game Speed Clash.')}>Buka di layar</button>}</article>)}{sessionsFromApi.length===0 && <p className="empty-history">Belum ada sesi dari backend. Buat sesi Rebut Sawah dari menu Sesi game.</p>}</div></section>
          <aside className="board-side"><section className="board-panel"><span className="board-label">KELAS AKTIF</span><h2>{cls}</h2><p>{cls === 'XI IPA 2' ? '32' : cls === 'XI IPA 1' ? '30' : '28'} siswa terdaftar</p><label className="board-select">Ganti kelas<select value={cls} onChange={e => setCls(e.target.value)}>{['XI IPA 2','XI IPA 1','X IPS 1'].map(c => <option key={c}>{c}</option>)}</select></label></section>
          <section className="board-panel"><h2>Riwayat sesi</h2><p className="empty-history">Sesi selesai akan tercatat pada riwayat kelas.</p></section>
          <button className="board-outline" onClick={logout}><Icon name="lock" size={16}/> Keluar dari Smartboard</button></aside>
        </div>
        <div className="board-user"><span>{profile.name}</span> · {profile.subject}</div>
      </>}
      {screen === 'session' && activeGame?.template === 'rebut_sawah' && <section className="sawah-game"><header className="sawah-top"><div><h1>Rebut Sawah</h1><span>Territory Grid</span><small>{activeGame.kuis} · mode Arena</small></div><div className="sawah-room"><small>Musim tanam {Math.min(plots.filter(p=>p.timPemilik).length+1,plots.length)} / {plots.length}</small><strong>Kode room <b>{activeGame.kode_room}</b></strong></div></header><div className="sawah-layout"><div className="sawah-board" role="grid" aria-label="Papan Rebut Sawah">{plots.map(plot => { const team=plot.timPemilik as keyof typeof teams|undefined; return <button role="gridcell" key={plot.id} className={`sawah-plot ${team?'owned '+team:''} ${plot.nilai>=50?'granary':''}`} style={team?{'--team-color':teams[team]?.color} as React.CSSProperties:undefined} onClick={()=>{setSelectedPlot(plot);setAnswer(null)}}><span>{plot.nilai>=50?'⌂':team||'♧'}</span><small>{plot.nilai>=50?'Lumbung ':''}{plot.nilai}</small></button> })}</div><div className="sawah-info"><section className="sawah-turn"><small>GILIRAN MENANAM</small><h2>{selectedPlot ? `Petak ${selectedPlot.baris}, ${selectedPlot.kolom}` : 'Papan siap dimainkan'}</h2><p>{selectedPlot ? `Petak bernilai ${selectedPlot.nilai} poin. Pilih soal untuk membuka petak.` : 'Pilih petak sawah di papan untuk melihat soal.'}</p></section><section className="sawah-hint">Ketuk petak bertanda tunas untuk membuka soal. Petak tengah adalah <b>lumbung padi (500)</b>: soal tersulit, panen terbesar.</section>{selectedPlot && <section className="sawah-question"><small>SOAL UNTUK PETAK · {selectedPlot.nilai} POIN</small>{gameQuestions[0]?.teks ? <h3>{gameQuestions[0].teks}</h3> : <h3>Soal belum tersedia untuk sesi ini.</h3>}<div>{gameQuestions[0]?.opsi.map(option=><button key={option.id} onClick={()=>setAnswer(Number(option.is_kunci))}><b>{option.huruf}</b>{option.teks}</button>)}</div>{answer!==null&&<p className="sawah-answer">{answer ? 'Jawaban benar.' : 'Jawaban belum tepat.'}</p>}</section>}<section className="sawah-score"><h3>Hasil panen sementara</h3>{Object.entries(teams).map(([code,team])=>{const owned=plots.filter(p=>p.timPemilik===code);return <div key={code}><b style={{background:team.color}}>{code}</b><strong>{team.name}</strong><small>{owned.length} petak</small><em>{owned.reduce((sum,p)=>sum+p.nilai,0)}</em></div>})}</section><button className="board-outline" onClick={()=>{setActiveGame(null);setScreen('dashboard')}}>Kembali ke sesi</button></div></div></section>}
    </main>
    <footer className="board-footer"><span>DOLAN Arena</span><span>Ruang pembelajaran interaktif</span></footer>
  </div>
}
