import { useEffect, useState } from 'react'
import { api } from '../services/api'
export type KuisData = { id:number; judul:string; mapel:string; bab:string; status:'draf'|'siap' }
export function useKuis() {
  const [data,setData]=useState<KuisData[]>([]); const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  useEffect(()=>{api<KuisData[]>('/kuis').then(setData).catch((e:unknown)=>setError(e instanceof Error?e.message:'Kuis gagal dimuat.')).finally(()=>setLoading(false))},[])
  return {data,loading,error}
}
