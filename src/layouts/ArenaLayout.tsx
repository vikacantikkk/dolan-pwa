import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { arenaApi } from '../services/api'

type Sesi = { id:number; nama:string; kode_room:string; template:string; status:string; kelas:string; kuis:string; jadwal:string|null }
type Device = { id:number; nama:string }

export default function ArenaLayout() {
  const navigate=useNavigate()
  const location=useLocation()
  const [device,setDevice]=useState<Device|null>(()=>JSON.parse(sessionStorage.getItem('dolan-arena-device')||'null') as Device|null)
  const [code,setCode]=useState('')
  const [error,setError]=useState('')
  const [sessions,setSessions]=useState<Sesi[]>([])
  const [busy,setBusy]=useState(false)
  const hasToken=Boolean(sessionStorage.getItem('dolan-arena-token'))
  useEffect(()=>{
    if(hasToken) arenaApi<Sesi[]>('/arena/beranda').then(setSessions).catch((e:unknown)=>{setError(e instanceof Error?e.message:'Sesi gagal dimuat.');sessionStorage.removeItem('dolan-arena-token');setDevice(null)})
  },[hasToken,location.pathname])
  const pair=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setBusy(true);setError('')
    try { const result=await arenaApi<{token:string;smartboard:Device}>('/arena/pairing',{method:'POST',body:JSON.stringify({kodePairing:code})});sessionStorage.setItem('dolan-arena-token',result.token);sessionStorage.setItem('dolan-arena-device',JSON.stringify(result.smartboard));setDevice(result.smartboard);navigate('/arena/beranda') }
    catch(e){setError(e instanceof Error?e.message:'Kode pairing gagal diverifikasi.')} finally{setBusy(false)}
  }
  if(!hasToken&&!device) return <main className="arena-shell"><form className="arena-pair-card" onSubmit={pair}><span className="eyebrow">DOLAN • SMARTBOARD</span><h1>Pasangkan layar kelas</h1><p>Minta guru membuat kode pairing di halaman Pengaturan, lalu masukkan kode tersebut di sini.</p><label>Kode pairing<input value={code} onChange={(e)=>setCode(e.target.value.toUpperCase())} maxLength={10} autoFocus required /></label>{error&&<p role="alert" className="auth-error">{error}</p>}<button className="primary-button" disabled={busy}>{busy?'Memeriksa…':'Masuk ke arena →'}</button><button className="text-button" type="button" onClick={()=>navigate('/login')}>Kembali ke login guru</button></form></main>
  const room=location.pathname.match(/\/arena\/(speed|sawah)\/([^/]+)/)
  if(room) return <main className="arena-screen"><div className="arena-topline"><span>{device?.nama||'Smartboard DOLAN'}</span><button onClick={()=>navigate('/arena/beranda')}>Kembali ke sesi</button></div><div className="arena-room"><span className="eyebrow">{room[1]==='speed'?'SPEED CLASH':'REBUT SAWAH'}</span><h1>Room {room[2]}</h1><p>Perangkat sudah terhubung. Permainan realtime memakai layanan Socket.io.</p></div></main>
  return <main className="arena-screen"><div className="arena-topline"><span>{device?.nama||'Smartboard DOLAN'}</span><button onClick={()=>{sessionStorage.removeItem('dolan-arena-token');sessionStorage.removeItem('dolan-arena-device');setDevice(null);navigate('/arena')}}>Putuskan</button></div><div className="arena-home"><span className="eyebrow">DOLAN • ARENA KELAS</span><h1>Sesi siap dimainkan</h1><p>Pilih sesi untuk menampilkan kode room di smartboard.</p><div className="arena-session-list">{sessions.map((item)=><button className="arena-session-card" key={item.id} onClick={()=>navigate(`/arena/${item.template==='rebut_sawah'?'sawah':'speed'}/${item.kode_room}`)}><span className="tag turquoise">{item.status}</span><strong>{item.nama}</strong><small>{item.kuis} · {item.kelas} · Room {item.kode_room}</small></button>)}{sessions.length===0&&<p>Belum ada sesi terjadwal atau berlangsung.</p>}</div></div></main>
}
