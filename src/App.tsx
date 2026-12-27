import { useEffect } from 'react'
import './dolan/dashboard.css'

function App() {
  useEffect(() => {
    void import('./dolan/dashboard.js')
  }, [])

  return (
    <>
      <div id="app" />
      <dialog id="modal" aria-labelledby="modal-title">
        <div id="modal-content" />
      </dialog>
      <div id="toast" role="status" aria-live="polite" />
    </>
  )
}

export default App