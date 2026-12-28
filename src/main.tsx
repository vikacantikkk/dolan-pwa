import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { Smartboard } from './Smartboard.tsx'
import ArenaLayout from './layouts/ArenaLayout.tsx'

const path = window.location.pathname
const screen = path.startsWith('/smartboard')
  ? <Smartboard profile={{ name: 'Smartboard kelas', email: '', subject: '' }} standalone onWeb={() => { window.location.href = '/' }} />
  : path.startsWith('/arena')
    ? <BrowserRouter><Routes><Route path="/arena/*" element={<ArenaLayout />} /></Routes></BrowserRouter>
    : <App />

createRoot(document.getElementById('root')!).render(<StrictMode>{screen}</StrictMode>)
