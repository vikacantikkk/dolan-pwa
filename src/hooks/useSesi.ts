import { useEffect, useState } from 'react'
import { api } from '../services/api'
export type SesiData = { id:number; nama:string; kode_room:string; template:string; status:string; kelas:string; kuis:string }
export function useSesi() {
  const [data,setData]=useState<SesiData[]>([]); const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  useEffect(()=>{api<SesiData[]>('/sesi').then(setData).catch((e:unknown)=>setError(e instanceof Error?e.message:'Sesi gagal dimuat.')).finally(()=>setLoading(false))},[])
  return {data,loading,error}
}
