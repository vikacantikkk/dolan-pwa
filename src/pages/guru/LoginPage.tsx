import type { FormEvent } from 'react'

type Props = {
  email: string
  password: string
  error: string
  onEmail(value: string): void
  onPassword(value: string): void
  onSubmit(event: FormEvent<HTMLFormElement>): void
}

export default function LoginPage({ email, password, error, onEmail, onPassword, onSubmit }: Props) {
  return <main className="auth-shell"><form className="auth-card" onSubmit={onSubmit}>
    <div className="brand-mark">▦</div><span className="eyebrow">DOLAN • ARENA BELAJAR</span>
    <h1>Masuk ke ruang guru</h1><p>Gunakan akun guru untuk menyambungkan PWA ke API DOLAN.</p>
    <label>Email<input type="email" autoComplete="username" value={email} onChange={(event) => onEmail(event.target.value)} required /></label>
    <label>Kata sandi<input type="password" autoComplete="current-password" value={password} onChange={(event) => onPassword(event.target.value)} required /></label>
    {error && <p className="auth-error" role="alert">{error}</p>}
    <button className="primary-button" type="submit">Masuk →</button><small>Akun contoh: guru@dolan.test · password123</small>
  </form></main>
}
