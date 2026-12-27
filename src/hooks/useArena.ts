import { useEffect, useState } from 'react'
import { arenaApi } from '../services/api'
export type ArenaSession = { id:number; nama:string; kode_room:string; template:string; status:string; kelas:string; kuis:string }
export function useArena() {
  const [data,setData]=useState<ArenaSession[]>([]); const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  useEffect(()=>{arenaApi<ArenaSession[]>('/arena/beranda').then(setData).catch((e:unknown)=>setError(e instanceof Error?e.message:'Sesi arena gagal dimuat.')).finally(()=>setLoading(false))},[])
  return {data,loading,error}
}
