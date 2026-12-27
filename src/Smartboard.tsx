import { useEffect, useState, type FormEvent } from 'react'
import { Icon } from './Icons'
import { QrCode } from './QrCode'
import { createPairing, readPairing } from './pairing'
import './Smartboard.css'

type Profile = { name: string; email: string; subject: string }
type Session = { name: string; chapter: string; count: number; mode: string; initials: string; color: string }
const sessions: Session[] = [
  { name: 'Speed Clash', chapter: 'Bab 3 · Barisan dan Deret', count: 10, mode: 'Latihan', initials: 'SC', color: 'amber' },
  { name: 'Territory Grid', chapter: 'Bab 2 · Fungsi', count: 12, mode: 'Tim', initials: 'TG', color: 'lavender' },
  { name: 'Speed Clash', chapter: 'Bab 1 · Latihan Remedial', count: 8, mode: 'Latihan', initials: 'SC', color: 'mint' },
]
const prompts = [
  { question: 'Berapa suku berikutnya dari barisan 2, 4, 6, 8, ...?', options: ['9','10','12','16'], answer: 1 },
  { question: 'Berapa beda pada barisan 5, 8, 11, 14, ...?', options: ['2','3','4','5'], answer: 1 },
  { question: 'Jika f(x) = 2x + 1, berapa nilai f(3)?', options: ['5','6','7','8'], answer: 2 },
]
function BoardBrand() {
  return <div className="board-brand"><span>D</span><strong>DOLAN <b>Arena</b></strong></div>
}
export function Smartboard({ profile, onWeb }: { profile: Profile; onWeb: () => void }) {
  const [screen, setScreen] = useState<'login' | 'dashboard' | 'session'>('login')
  const [pairing, setPairing] = useState(() => readPairing() ?? createPairing())
  const [now, setNow] = useState(Date.now)
  const [email, setEmail] = useState(profile.email)
  const [password, setPassword] = useState('')
  const [cls, setCls] = useState('XI IPA 2')
  const [chosen, setChosen] = useState(0)
  const [question, setQuestion] = useState(0)
  const [answer, setAnswer] = useState<number | null>(null)
  const [history, setHistory] = useState<{ name: string; chapter: string; cls: string }[]>([])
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
  function openSession(i: number) { setChosen(i); setQuestion(0); setAnswer(null); setScreen('session') }
  function nextQuestion() {
    if (question < prompts.length - 1) { setQuestion(question + 1); setAnswer(null) }
    else { setHistory(h => [{ name: sessions[chosen].name, chapter: sessions[chosen].chapter, cls }, ...h]); setScreen('dashboard') }
  }
  const current = prompts[question]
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
        <div className="board-dashboard-grid"><section className="board-panel"><div className="board-section-head"><h2>Sesi siap dimainkan</h2><span className="board-count">{sessions.length} sesi</span></div><div className="session-list">{sessions.map((s,i) => <article className="session-row" key={s.chapter}><span className={`session-icon ${s.color}`}>{s.initials}</span><div><h3>{s.name}</h3><p>{s.chapter} · {s.count} soal · {s.mode}</p></div><button className="board-primary" onClick={() => openSession(i)}>Buka di layar</button></article>)}</div></section>
          <aside className="board-side"><section className="board-panel"><span className="board-label">KELAS AKTIF</span><h2>{cls}</h2><p>{cls === 'XI IPA 2' ? '32' : cls === 'XI IPA 1' ? '30' : '28'} siswa terdaftar</p><label className="board-select">Ganti kelas<select value={cls} onChange={e => setCls(e.target.value)}>{['XI IPA 2','XI IPA 1','X IPS 1'].map(c => <option key={c}>{c}</option>)}</select></label></section>
          <section className="board-panel"><h2>Riwayat sesi</h2>{history.length ? history.map((h,i) => <div className="history-row" key={i}><strong>{h.name}</strong><small>{h.cls} · Baru saja</small></div>) : <p className="empty-history">Sesi yang selesai di demo ini akan muncul di sini.</p>}</section>
          <button className="board-outline" onClick={logout}><Icon name="lock" size={16}/> Keluar dari Smartboard</button></aside>
        </div>
        <div className="board-user"><span>{profile.name}</span> · {profile.subject}</div>
      </>}
      {screen === 'session' && <section className="board-panel play-panel"><div className="board-section-head"><span className="board-label">{sessions[chosen].name} · {cls}</span><button className="board-outline" onClick={() => setScreen('dashboard')}>Kembali</button></div><p className="play-progress">Pratinjau soal {question + 1} dari {prompts.length}</p><div className="progress-track"><i style={{ width: `${(question + 1) / prompts.length * 100}%` }}/></div><h2>{current.question}</h2><div className="answer-grid">{current.options.map((o,i) => <button key={o} className={answer === i ? 'chosen' : ''} disabled={answer !== null} onClick={() => setAnswer(i)}><b>{String.fromCharCode(65+i)}</b>{o}</button>)}</div>{answer !== null && <div className="play-feedback"><span>{answer === current.answer ? 'Jawaban benar!' : `Jawaban benar adalah ${current.options[current.answer]}.`}</span><button className="board-primary" onClick={nextQuestion}>{question === prompts.length - 1 ? 'Selesai' : 'Soal berikutnya'}</button></div>}</section>}
    </main>
    <footer className="board-footer"><span>DOLAN Arena</span><span>Ruang pembelajaran interaktif</span></footer>
  </div>
}
