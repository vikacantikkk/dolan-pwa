import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../../services/api'

type Student = {
  name: string
  date: string
  status: 'Selesai' | 'Mengerjakan' | 'Belum mulai'
  score: string
  className: string
  id?: string | number
}

type ClassItem = { id?: number; name: string; subject: string; studentCount?: number }
type ApiClass = { id: number; nama: string; jumlah_siswa: number; mata_pelajaran?: string }
type ApiStudent = { id: number; kelas_id: number; nama: string; nis: string; login_terakhir: string | null }
type KelasProps = { onNotice?: (message: string) => void }

const students: [string, string, Student['status'], string][] = [
  ['Nadia Kusuma', '2026/04/05', 'Selesai', 'A'],
  ['Bagas Pratama', '2026/04/05', 'Mengerjakan', 'B'],
  ['Intan Permata', '2026/04/05', 'Selesai', 'A'],
  ['Rizky Maulana', '2026/04/04', 'Belum mulai', '—'],
  ['Fajar Ramadhan', '2026/04/04', 'Selesai', 'B'],
]
const defaultClasses: ClassItem[] = [
  { name: 'XI IPA 2', subject: 'Matematika' },
  { name: 'X IPA 1', subject: 'Matematika' },
  { name: 'XII IPA 1', subject: 'Matematika' },
]

export default function Kelas({ onNotice = () => {} }: KelasProps) {
  const [selectedClass, setSelectedClass] = useState('XI IPA 2')
  const [classList, setClassList] = useState(() => {
    try {
      return (JSON.parse(localStorage.getItem('asalink-classes') || 'null') as ClassItem[] | null) || defaultClasses
    } catch {
      return defaultClasses
    }
  })
  const [studentList, setStudentList] = useState<Student[]>(() => {
    try {
      return (JSON.parse(localStorage.getItem('asalink-students') || 'null') as Student[] | null) || students.map(([name, date, status, score]) => ({ name, date, status, score, className: 'XI IPA 2' }))
    } catch {
      return students.map(([name, date, status, score]) => ({ name, date, status, score, className: 'XI IPA 2' }))
    }
  })
  useEffect(() => {
    let active = true
    Promise.all([api<ApiClass[]>('/kelas'), api<ApiStudent[]>('/siswa')])
      .then(([classes, studentsFromApi]) => {
        if (!active) return
        const names = new Map(classes.map((item) => [item.id, item.nama]))
        setClassList(classes.map((item) => ({ id: item.id, name: item.nama, subject: item.mata_pelajaran || '—', studentCount: item.jumlah_siswa })))
        setStudentList(studentsFromApi.map((item) => ({
          name: item.nama,
          id: item.nis,
          className: names.get(item.kelas_id) || '',
          date: item.login_terakhir ? item.login_terakhir.slice(0, 10) : '—',
          status: 'Belum mulai' as Student['status'],
          score: '—',
        })))
      })
      .catch((error: unknown) => { if (active) onNotice(error instanceof Error ? error.message : 'Data kelas gagal dimuat.') })
    return () => { active = false }
  }, [onNotice])
  const [search, setSearch] = useState('')
  const [showStudentForm, setShowStudentForm] = useState(false)
  const [studentName, setStudentName] = useState('')
  const [studentId, setStudentId] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const [showClassForm, setShowClassForm] = useState(false)
  const [newClassName, setNewClassName] = useState('')
  const [newClassYear, setNewClassYear] = useState('2026/2027')
  const [classFormMessage, setClassFormMessage] = useState('')
  const countStudents = (name: string) => classList.find((item) => item.name === name)?.studentCount ?? studentList.filter((student) => student.className === name).length
  const visibleStudents = studentList.filter((student) => student.className === selectedClass && student.name.toLowerCase().includes(search.toLowerCase()))

  const addClass = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = newClassName.trim()
    if (classList.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      setClassFormMessage('Nama kelas ini sudah terdaftar.')
      return
    }
    let created: ApiClass
    try {
      created = await api<ApiClass>('/kelas', { method: 'POST', body: JSON.stringify({ nama: name, tahunAjaran: newClassYear }) })
    } catch (error) {
      setClassFormMessage(error instanceof Error ? error.message : 'Kelas gagal disimpan ke API.')
      return
    }
    const nextClasses = [...classList, { id: created.id, name: created.nama, subject: created.mata_pelajaran || '—', studentCount: 0 }]
    setClassList(nextClasses)
    localStorage.setItem('asalink-classes', JSON.stringify(nextClasses))
    setSelectedClass(name)
    setNewClassName('')
    setClassFormMessage('')
    setShowClassForm(false)
    onNotice(`Kelas ${name} berhasil ditambahkan.`)
  }

  const addStudent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = studentName.trim()
    const id = studentId.trim()
    if (studentList.some((student) => student.className === selectedClass && student.name.toLowerCase() === name.toLowerCase())) {
      setFormMessage('Nama siswa tersebut sudah terdaftar di kelas ini.')
      return
    }
    const selected = classList.find((item) => item.name === selectedClass)
    if (!selected?.id) { setFormMessage('Kelas belum tersedia di API.'); return }
    let created: ApiStudent
    try {
      created = await api<ApiStudent>('/siswa', { method: 'POST', body: JSON.stringify({ kelasId: selected.id, nama: name, nis: id, tim: 'A' }) })
    } catch (error) {
      setFormMessage(error instanceof Error ? error.message : 'Siswa gagal disimpan ke API.')
      return
    }
    const nextStudents: Student[] = [...studentList, { name: created.nama, id: created.nis, className: selectedClass, date: '—', status: 'Belum mulai', score: '—' }]
    setStudentList(nextStudents)
    setClassList((current) => current.map((item) => item.id === selected.id ? { ...item, studentCount: (item.studentCount || 0) + 1 } : item))
    localStorage.setItem('asalink-students', JSON.stringify(nextStudents))
    setStudentName('')
    setStudentId('')
    setFormMessage('Siswa berhasil ditambahkan.')
    onNotice(`${name} berhasil ditambahkan ke ${selectedClass}.`)
    setShowStudentForm(false)
  }

  return (
    <div className="feature-page">
      <div className="page-heading feature-heading">
        <div><h1>Kelas &amp; siswa</h1><p>Kelola kelas, pantau keaktifan, dan lihat progres siswa.</p></div>
        <button className="primary-button" onClick={() => { setShowClassForm((open) => !open); setClassFormMessage('') }}>{showClassForm ? 'Tutup' : '+ Tambah kelas'}</button>
      </div>
      {showClassForm && <form className="add-class-form settings-card" onSubmit={addClass}><label>Nama kelas<input value={newClassName} onChange={(event) => { setNewClassName(event.target.value); setClassFormMessage('') }} placeholder="Contoh: X IPA 3" required /></label><label>Tahun ajaran<input value={newClassYear} onChange={(event) => setNewClassYear(event.target.value)} placeholder="2026/2027" required /></label><button className="primary-button" type="submit">Simpan kelas</button>{classFormMessage && <p className="class-form-message" role="alert">{classFormMessage}</p>}</form>}
      <div className="class-workspace">
        <aside className="class-list settings-card">
          <h2>Kelas saya</h2>
          {classList.map(({ name, subject }) => (
            <button key={name} className={`class-choice ${selectedClass === name ? 'selected' : ''}`} onClick={() => setSelectedClass(name)}>
              <strong>{name}</strong><span>{countStudents(name)} siswa · {subject}</span>
            </button>
          ))}
        </aside>
        <section className="settings-card student-panel">
          <div className="student-panel-heading"><div><h2>{selectedClass}</h2><p>Daftar siswa dan progres belajar.</p></div><div className="student-actions"><button className="small-button" onClick={() => { setShowStudentForm((open) => !open); setFormMessage('') }}>{showStudentForm ? 'Tutup' : '+ Tambah siswa'}</button><button className="small-button secondary-small-button" onClick={() => onNotice(`Kode kelas ${selectedClass}: KLS-7A2B`)}>Salin kode kelas</button></div></div>
          {showStudentForm && <form className="add-student-form" onSubmit={addStudent}><label>Nama siswa<input value={studentName} onChange={(event) => setStudentName(event.target.value)} placeholder="Masukkan nama lengkap" required /></label><label>NIS<input value={studentId} onChange={(event) => setStudentId(event.target.value)} placeholder="Nomor induk siswa" required /></label><button className="primary-button" type="submit">Simpan siswa</button></form>}
          {formMessage && <p className="student-form-message" role="status">{formMessage}</p>}
          <div className="student-toolbar"><span>{countStudents(selectedClass)} siswa terdaftar</span><input aria-label="Cari nama siswa" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama siswa..." /></div>
          <div className="table-scroll"><table className="student-table"><thead><tr><th>Nama siswa</th><th>Terakhir aktif</th><th>Status sesi</th><th>Nilai</th><th>Aksi</th></tr></thead><tbody>{visibleStudents.map(({ name, date, status, score, id }) => <tr key={`${selectedClass}-${id || name}`}><td>{name}</td><td>{date}</td><td><span className={`student-status ${status === 'Selesai' ? 'done' : status === 'Mengerjakan' ? 'working' : 'pending'}`}>{status}</span></td><td>{score}</td><td><button className="row-action" onClick={() => onNotice(`Detail ${name} dibuka.`)}>Detail</button></td></tr>)}{visibleStudents.length === 0 && <tr><td colSpan={5} className="empty-students">Tidak ada siswa yang cocok.</td></tr>}</tbody></table></div>
        </section>
      </div>
    </div>
  )
}
