import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import GuruLayout from './layouts/GuruLayout'
import ArenaLayout from './layouts/ArenaLayout'

export default function AppRouter() {
  return <BrowserRouter><Routes>
    <Route path="/login" element={<GuruLayout />} />
    <Route path="/guru" element={<GuruLayout />} />
    <Route path="/guru/*" element={<GuruLayout />} />
    <Route path="/arena/*" element={<ArenaLayout />} />
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes></BrowserRouter>
}
