import './dashboard.css';
import { initialQuizzes } from './data.js';
import { api } from '../services/api';
const paths = {
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h9M3 6h1m-1 6h1m-1 6h1"/>',
 game:'<path d="M7 8h10c3 0 4 2 5 8 .5 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.5 1-4-2 1-6 2-8 5-8zM7 10v5m-2.5-2.5h5m6-1h.01m3 3h.01"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-3-3.87M15 3a4 4 0 0 1 0 8"/> <circle cx="10" cy="7" r="4"/>',
 chart:'<path d="M4 20h17M7 16V9m5 7V4m5 12v-6"/>',
 settings:'<path d="m9 3 1-1h4l1 3 3 1 2-1 2 3-2 3v3l2 2-2 4-3-1-3 2h-4l-1-3-3-1-2 1-2-4 2-2V9l-1-2 3-3 3 1z"/><circle cx="12" cy="12" r="3"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', chevron:'<path d="m9 18 6-6-6-6"/>',
 check:'<path d="m5 12 4 4L19 6"/>', alert:'<path d="m12 3 10 17H2zM12 9v4m0 3h.01"/>',
 monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
 bulb:'<path d="M9 18h6m-5 3h4M8 14a7 7 0 1 1 8 0c-1 1-2 2-2 3h-4c0-1-1-2-2-3z"/>',
 file:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h7"/>',
 star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', edit:'<path d="m4 20 4-1 12-12-3-3L5 16zM14 7l3 3"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>', menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 book:'<path d="M12 6c-3-3-7-3-10-2v14c4-1 7 0 10 3 3-3 6-4 10-3V4c-3-1-7-1-10 2zm0 0v15"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m-6 6 6 4"/>'
};
const icon = (name, size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey = 'dolan-teacher-ui-v1';
let state = {quizzes:structuredClone(initialQuizzes), invites:[], sessions:[]};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && Array.isArray(saved.quizzes) && saved.quizzes.length && Array.isArray(saved.invites) && Array.isArray(saved.sessions)) state = saved;
} catch {}
function save() { try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {} }
let page = location.hash === '#bank-soal' ? 'bank' : 'home';
let selected = state.quizzes[0].id, subject = 'Semua', query = '', questionFilter = 'Semua', questionQuery = '';
let modalContext = null;
let app = document.getElementById('app');
let modal = document.getElementById('modal');
let modalContent = document.getElementById('modal-content');
let classesData = [];
const toQuiz = (raw) => ({
  id:raw.id,subject:raw.mapel||'Umum',title:raw.judul,class:raw.kelas_sasaran||'Semua kelas',status:raw.status==='siap'?'Siap':'Draft',
  questions:(raw.soal||[]).map(item=>{
    const options=(item.opsi||[]).map(option=>option.teks),correct=(item.opsi||[]).find(option=>Boolean(option.is_kunci))?.teks||'';
    return {id:item.id,text:item.teks,answer:correct,type:item.tipe==='benar_salah'?'Benar/salah':item.tipe==='isian'?'Isian singkat':'Pilihan ganda',options:item.tipe==='benar_salah'?['Benar','Salah']:options,level:item.bloom,duration:item.durasi_detik,explanation:item.pembahasan||'',reviewed:true};
  })
});
async function loadApiQuizzes(){
  const list=await api('/kuis');
  const details=await Promise.all(list.map(item=>api(`/kuis/${item.id}`)));
  state={...state,quizzes:details.map(toQuiz)};
  if(state.quizzes.length&&!state.quizzes.some(item=>item.id===selected))selected=state.quizzes[0].id;
  render();
}
function apiQuestion(item,kuisId){
  const type=item.type==='Pilihan ganda'?'pilihan_ganda':item.type==='Benar/salah'?'benar_salah':'isian';
  const answers=type==='pilihan_ganda'?item.options.map((teks,i)=>({teks,kunci:teks===item.answer})):type==='benar_salah'?['Benar','Salah'].map(teks=>({teks,kunci:teks===item.answer})):[{teks:item.answer,kunci:true}];
  return {kuisId,tipe:type,teks:item.text,bloom:item.level,kesulitan:'sedang',durasiDetik:Number(item.duration)||30,pembahasan:item.explanation||null,opsi:answers};
}
const brand = `<span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>DOLAN</span>`;
const nav = [['home','Beranda','home'],['list','Bank soal','bank'],['game','Sesi game','sessions'],['users','Kelas & siswa','classes'],['chart','Laporan','reports'],['settings','Pengaturan','settings']];
function sidebar() {
  return `<aside class="sidebar" id="sidebar">
    <a class="brand" href="#beranda" aria-label="DOLAN Beranda">${brand}</a>
    <div class="nav-label">RUANG KERJA</div>
    <nav aria-label="Navigasi utama">${nav.map(([ic,label,id]) => `<button class="nav-item ${page === id ? 'active' : ''}" data-nav="${id}" ${page === id ? 'aria-current="page"' : ''}>${icon(ic)}<span>${esc(label)}</span>${page === id ? '<i class="nav-indicator"></i>' : ''}</button>`).join('')}</nav>
    <div class="sidebar-bottom"><div class="profile"><span class="avatar">RG</span><span><strong>Rizki Guru</strong><small>Matematika · SMA</small></span></div></div>
  </aside>`;
}
function header() {
  const date = new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());
  return `<header class="topbar"><div class="mobile-brand"><button class="square" data-action="menu" aria-label="Buka menu" aria-expanded="false">${icon('menu')}</button><span class="brand">${brand}</span></div>
    <div class="breadcrumb"><span>Ruang guru</span>${icon('chevron',15)}<strong>${page === 'home' ? 'Beranda' : 'Bank soal'}</strong></div>
    <div class="top-meta"><span class="date">${esc(date)}</span><button class="board-status" data-action="board"><i></i> Smartboard</button></div></header>`;
}
function art() {
  return `<div class="hero-art" aria-hidden="true"><div class="art-halo"></div><div class="art-board">
    ${[['A','lav'],['','lav'],['','pale'],['B','peach'],['','pale'],['★','cobalt'],['','pale'],['','peach'],['C','aqua'],['','pale'],['','rose'],['D','rose']].map(([t,c]) => `<span class="art-tile ${c}">${t}</span>`).join('')}
    </div><span class="spark spark-one">✦</span><span class="spark spark-two">✧</span></div>`;
}
function metric(ic, tone, label, value, note) {
  return `<article class="metric"><span class="icon-box ${tone}">${icon(ic,21)}</span><div class="metric-value">${value}</div><strong>${label}</strong><small>${note}</small></article>`;
}
function home() {
  const quiz = state.quizzes.find(q => q.id === 1) || state.quizzes[0];
  if (!quiz) return `<div class="bank-page"><section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="eyebrow-dot"></span> BERANDA GURU</div><h1>Ubah bab jadi<br>arena kelas</h1><p>Tambahkan kuis dari Bank Soal untuk mulai menyiapkan sesi belajar.</p><button class="primary-btn" data-action="new-quiz">Buat kuis pertama ${icon('arrow',17)}</button></div>${art()}</section><section class="surface recent"><div class="section-head"><div><span class="kicker">BANK SOAL</span><h2>Belum ada kuis</h2></div><button class="outline-btn" data-action="new-quiz">${icon('plus',16)} Kuis baru</button></div><p class="empty">Buat kuis agar data kelas dan sesi bisa dikelola dari halaman ini.</p></section></div>`;
  const count = quiz.questions.length;
  const hots = quiz.questions.filter(q => ['C4','C5','C6'].includes(q.level)).length;
  return `<div class="content-grid"><div class="primary-column">
    <section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="eyebrow-dot"></span> BERANDA GURU</div>
    <h1>Ubah bab jadi<br>arena kelas</h1><p>Siapkan soal dan sesi game untuk kelas yang lebih interaktif.</p>
    <button class="primary-btn" data-action="session">Buat sesi game <span class="round-arrow">${icon('arrow',17)}</span></button></div>${art()}</section>
    <section><div class="section-head"><div><span class="kicker">RINGKASAN MATERI</span><h2>Aktivitas soal</h2></div><button class="link-btn" data-nav="bank">Bank soal ${icon('arrow',16)}</button></div>
    <div class="metrics">${metric('file','blue-tone','Total soal',count,esc(quiz.title))}
    ${metric('check','mint-tone','Sudah direview',quiz.questions.filter(q => q.reviewed !== false).length+`<span class="denom"> / ${count}</span>`,'Siap dipakai di game')}
    ${metric('star','orange-tone','Soal HOTS', (count ? Math.round(hots/count*100) : 0)+'%','Level C4–C6')}</div></section>
    <section><div class="section-head"><div><span class="kicker">PERMAINAN</span><h2>Template game</h2></div></div>
    <div class="templates">${[['SC','Speed Clash','Adu cepat menjawab benar. Cocok untuk pemanasan.','peach-tone'],['TG','Territory Grid','Tim merebut petak dengan tingkat kesulitan berbeda.','purple-tone']].map(([abbr,name,desc,tone]) => `<article class="template-card"><span class="template-icon ${tone}">${abbr}</span><div><h3>${name}</h3><p>${desc}</p><button class="link-btn" data-action="session" data-template="${name}">Pakai template ${icon('arrow',15)}</button></div></article>`).join('')}</div></section>
    <section class="surface recent"><div class="section-head"><div><span class="kicker">BANK SOAL</span><h2>Soal terbaru</h2></div><button class="outline-btn" data-action="add-question">${icon('plus',16)} Tambah soal</button></div>
    ${quiz.questions.slice(0,3).map((q,i) => `<button class="recent-row" data-action="question-detail" data-index="${i}" data-id="${quiz.id}"><span class="level ${q.level}">${q.level}</span><span class="recent-text"><strong>${esc(q.text)}</strong><small>${esc(q.type)} · ${q.duration} dtk</small></span>${icon('chevron',17)}</button>`).join('') || '<p class="empty">Belum ada soal.</p>'}
    </section></div>
    <aside class="insights">
      <section class="insight-card"><div class="insight-heading"><h2>Notifikasi</h2><button class="mini-link" data-action="notifications" aria-label="Lihat notifikasi">${icon('arrow',17)}</button></div>
      ${[['check','mint-tone','Sesi selesai','Speed Clash · XI IPA 2'],['alert','orange-tone','6 soal perlu review','Hasil impor CSV Bab 3'],['monitor','blue-tone','Smartboard terhubung','Ruang XI IPA 2']].map(([ic,t,tit,sub]) => `<div class="notice"><span class="icon-box ${t}">${icon(ic,20)}</span><div><strong>${tit}</strong><small>${sub}</small></div></div>`).join('')}</section>
      <section class="insight-card"><div class="insight-heading"><h2>Tips hari ini</h2><button class="mini-link" data-action="tips" aria-label="Lihat tips">${icon('arrow',17)}</button></div>
      <div class="tip"><span class="icon-box orange-tone">${icon('bulb',20)}</span><div><strong>Campur level Bloom</strong><p>Sisipkan 1 soal C4 tiap 3 soal C1–C2 agar siswa juga berlatih analisis.</p></div></div></section>
      <section class="insight-card"><div class="insight-heading"><h2>Ajakan berbagi soal</h2><button class="mini-link" data-action="invites" aria-label="Lihat ajakan">${icon('arrow',17)}</button></div>
      ${[['GM','Guru Matematika','30 soal Bab 2 Fungsi'],['GF','Guru Fisika','Soal lintas mapel']].map(([a,n,d],i) => `<div class="invite"><span class="invite-avatar invite-${i}">${a}</span><div><strong>${n}</strong><small>${d}</small><button class="link-btn" data-action="accept" data-index="${i}" ${state.invites.includes(i) ? 'disabled' : ''}>${state.invites.includes(i) ? 'Diterima' : 'Terima'}</button></div></div>`).join('')}</section>
    </aside></div>`;
}
const subjects = ['Semua','Matematika','Biologi','Sejarah'];
function toneFor(q) { return q.subject === 'Biologi' ? 'mint-tone' : q.subject === 'Sejarah' ? 'yellow-tone' : q.id === 1 ? 'orange-tone' : 'blue-tone'; }
function quizCards() {
  const filtered = state.quizzes.filter(q => (subject === 'Semua' || q.subject === subject) && (q.title+' '+q.subject).toLowerCase().includes(query.toLowerCase()));
  if (!filtered.length) return '<div class="empty surface">Tidak ada kuis yang cocok. Coba kata kunci atau mapel lain.</div>';
  return `<div class="quiz-grid">${filtered.map(q => {
    const counts = [0,0,0]; q.questions.forEach(x => counts[Number(x.level.slice(1)) <= 2 ? 0 : x.level === 'C3' ? 1 : 2]++);
    const code = q.subject === 'Biologi' ? 'BIO' : q.subject === 'Sejarah' ? 'SEJ' : (q.title.match(/Bab \d+/)?.[0].replace('Bab ','B') || 'MAT');
    return `<article class="quiz-card ${selected === q.id ? 'selected' : ''}"><button class="quiz-select" data-action="select-quiz" data-id="${q.id}" aria-pressed="${selected === q.id}">
      <span class="quiz-top"><span class="quiz-code ${toneFor(q)}">${esc(code)}</span><span><strong>${esc(q.title)}</strong><small>${esc(q.subject)} · ${esc(q.class)}</small></span></span>
      <span class="quiz-meta"><span>${q.questions.length} soal</span><span class="pill ${q.status === 'Siap' ? 'ready' : 'draft'}">${esc(q.status)}</span></span>
      <span class="level-bar" aria-label="Distribusi level Bloom">${counts.map((n,i) => `<i class="bar-${i}" style="flex:${n}"></i>`).join('')}</span></button>
      <div class="quiz-actions"><button class="link-btn" data-action="select-quiz" data-id="${q.id}">Lihat soal ${icon('arrow',14)}</button><button class="square small" data-action="edit-quiz" data-id="${q.id}" aria-label="Edit ${esc(q.title)}">${icon('edit',16)}</button></div></article>`;
  }).join('')}</div>`;
}
function questionTable() {
  const q = state.quizzes.find(x => x.id === selected);
  if (!q) return '';
  const rows = q.questions.map((item,index) => ({item,index})).filter(({item}) => (questionFilter === 'Semua' || item.level === questionFilter) && item.text.toLowerCase().includes(questionQuery.toLowerCase()));
  return `<section class="surface detail-panel" id="quiz-detail"><div class="detail-head"><div><span class="kicker">ISI KUIS</span><h2>${esc(q.title)}</h2><p>${esc(q.subject)} · ${esc(q.class)} · ${q.questions.length} soal</p></div>
  <button class="primary-btn compact" data-action="add-question" data-id="${q.id}">${icon('plus',17)} Tambah soal</button></div>
  <div class="table-tools"><label class="search-field">${icon('search',18)}<input id="question-search" placeholder="Cari dalam kuis..." value="${esc(questionQuery)}"></label>
  <label class="filter-select"><span>Level</span><select id="level-filter">${['Semua','C1','C2','C3','C4','C5','C6'].map(l => `<option ${l === questionFilter ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
  <div class="table-wrap"><table><thead><tr><th>No.</th><th>Soal</th><th>Bloom</th><th>Tipe</th><th>Durasi</th><th>Aksi</th></tr></thead><tbody>
  ${rows.map(({item,index}) => `<tr><td>${index+1}</td><td><button class="question-name" data-action="question-detail" data-id="${q.id}" data-index="${index}">${esc(item.text)}</button></td>
  <td><span class="level ${item.level}">${item.level}</span></td><td>${esc(item.type)}</td><td>${item.duration} dtk</td><td><div class="row-actions"><button class="square small" data-action="edit-question" data-id="${q.id}" data-index="${index}" aria-label="Edit soal ${index+1}">${icon('edit',15)}</button><button class="square small danger-text" data-action="delete-question" data-id="${q.id}" data-index="${index}" aria-label="Hapus soal ${index+1}">${icon('trash',15)}</button></div></td></tr>`).join('') || '<tr><td colspan="6" class="empty">Tidak ada soal yang cocok.</td></tr>'}
  </tbody></table></div><div class="table-foot">Menampilkan ${rows.length} dari ${q.questions.length} soal</div></section>`;
}
function bank() {
  return `<div class="bank-page"><div class="page-heading"><div><span class="kicker">MATERI & KUIS</span><h1>Bank soal</h1><p>Kelola kumpulan soal per bab dan siapkan kuis untuk kelas.</p></div>
  <div class="heading-actions"><button class="outline-btn" data-action="add-question">${icon('plus',16)} Tambah soal</button><button class="primary-btn compact" data-action="new-quiz">${icon('plus',17)} Kuis baru</button></div></div>
  <section class="bank-library"><div class="bank-toolbar"><label class="search-field">${icon('search',19)}<input id="quiz-search" placeholder="Cari kuis atau bab..." value="${esc(query)}"></label>
  <div class="chips" aria-label="Filter mata pelajaran">${subjects.map(s => `<button class="chip ${subject === s ? 'chosen' : ''}" data-action="subject" data-subject="${s}" aria-pressed="${subject === s}">${s}</button>`).join('')}</div></div>
  <div id="quiz-results">${quizCards()}</div>
  <div class="legend"><span><i class="bar-0"></i>C1–C2</span><span><i class="bar-1"></i>C3</span><span><i class="bar-2"></i>C4–C6 (HOTS)</span></div></section>
  <div id="detail-results">${questionTable()}</div></div>`;
}
function render() {
  app.innerHTML = `<div class="emi-dashboard">${page === 'home' ? home() : bank()}</div>`;
  document.title = (page === 'home' ? 'Beranda Guru' : 'Bank Soal') + ' · DOLAN';
}
function navigate(next) {
  if (next === 'sessions' || next === 'classes' || next === 'reports' || next === 'settings') {
    const hash = { sessions: '#sesi-game', classes: '#kelas-siswa', reports: '#laporan', settings: '#pengaturan' }[next];
    if (location.hash !== hash) location.hash = hash;
    return;
  }
  if (next !== 'home' && next !== 'bank') { info(next); return; }
  page = next; const hash = next === 'home' ? '#beranda' : '#bank-soal';
  if (location.hash !== hash) history.pushState(null,'',hash);
  render(); window.scrollTo(0,0);
}
window.addEventListener('popstate', () => { page = location.hash === '#bank-soal' ? 'bank' : 'home'; render(); });
window.addEventListener('hashchange', () => { const next = location.hash === '#bank-soal' ? 'bank' : 'home'; if (page !== next) {page = next; render();} });
let toastTimer;
function toast(message) {
  const el = document.getElementById('toast'); el.innerHTML = icon('check',18) + '<span>'+esc(message)+'</span>';
  el.classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('visible'),3000);
}
function openModal(title, html, context={}) {
  modalContext = context;
  modalContent.innerHTML = `<div class="modal-heading"><h2 id="modal-title">${esc(title)}</h2><button class="square" data-action="close" aria-label="Tutup">${icon('close')}</button></div>${html}`;
  if (!modal.open) modal.showModal();
}
function options(values, value) { return values.map(v => `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(v)}</option>`).join(''); }
function quizOptions(id) { return state.quizzes.map(q => `<option value="${q.id}" ${q.id === id ? 'selected' : ''}>${esc(q.title)} · ${esc(q.subject)}</option>`).join(''); }
function field(label, input) { return `<label class="field"><span>${label}</span>${input}</label>`; }
function questionForm(id, index=null) {
  const quiz = state.quizzes.find(q => q.id === id) || state.quizzes[0];
  const item = index === null ? null : quiz.questions[index];
  const type = item?.type || 'Pilihan ganda';
  openModal(item ? 'Edit soal' : 'Tambah soal', `<form data-form="question" class="form">
  ${field('Kuis',`<select name="quiz" ${item ? 'disabled' : ''}>${quizOptions(quiz.id)}</select>`)}
  ${field('Teks soal',`<textarea name="text" rows="3" maxlength="500" required placeholder="Tulis pertanyaan...">${esc(item?.text || '')}</textarea>`)}
  <div class="form-grid">${field('Tipe soal',`<select name="type" id="question-type">${options(['Pilihan ganda','Isian singkat','Benar/salah'],type)}</select>`)}
  ${field('Level Bloom',`<select name="level">${options(['C1','C2','C3','C4','C5','C6'],item?.level || 'C2')}</select>`)}</div>
  ${field('Durasi (detik)',`<input name="duration" type="number" min="5" max="600" required value="${item?.duration || 30}">`)}
  <div id="answer-fields"></div>
  ${field('Pembahasan',`<textarea name="explanation" rows="2" maxlength="1000" placeholder="Penjelasan jawaban (opsional)">${esc(item?.explanation || '')}</textarea>`)}
  <div class="form-actions"><button type="button" class="outline-btn" data-action="close">Batal</button><button class="primary-btn compact" type="submit">Simpan soal</button></div></form>`,{kind:'question',id:quiz.id,index,item});
  answerFields(type,item);
}
function answerFields(type,item) {
  const box = document.getElementById('answer-fields');
  if (type === 'Pilihan ganda') {
    const vals = item?.options?.length ? item.options : ['','','',''];
    box.innerHTML = `<div class="answer-options"><strong>Opsi jawaban</strong><small>Pilih satu jawaban yang benar.</small>
    ${vals.map((v,i) => `<div class="option-row"><input type="radio" name="correct" value="${i}" aria-label="Jawaban benar ${String.fromCharCode(65+i)}" ${(item ? v === item.answer : i === 0) ? 'checked' : ''} required><span>${String.fromCharCode(65+i)}</span><input name="option" aria-label="Opsi ${String.fromCharCode(65+i)}" required maxlength="200" value="${esc(v)}"></div>`).join('')}</div>`;
  } else if (type === 'Benar/salah') {
    box.innerHTML = field('Jawaban benar',`<select name="answer">${options(['Benar','Salah'],item?.answer || 'Benar')}</select>`);
  } else box.innerHTML = field('Jawaban benar',`<input name="answer" required maxlength="200" value="${esc(item?.answer || '')}">`);
}
function quizForm(id) {
  const q = state.quizzes.find(x => x.id === id);
  openModal(q ? 'Edit kuis' : 'Kuis baru', `<form class="form" data-form="quiz">
  ${field('Judul kuis',`<input name="title" required maxlength="100" placeholder="Contoh: Bab 4 · Peluang" value="${esc(q?.title || '')}">`)}
  ${field('Mata pelajaran',`<select name="subject">${options(subjects.slice(1),q?.subject || 'Matematika')}</select>`)}
  ${field('Kelas',`<select name="class">${options(['XI IPA 2','XI IPA 1','X IPA 1'],q?.class || 'XI IPA 2')}</select>`)}
  ${field('Status',`<select name="status">${options(['Draft','Siap'],q?.status || 'Draft')}</select>`)}
  <div class="form-actions">${q ? `<button type="button" class="outline-btn danger-text" data-action="delete-quiz" data-id="${q.id}">Hapus kuis</button>` : ''}<button class="primary-btn compact" type="submit">Simpan kuis</button></div></form>`,{kind:'quiz',id:q?.id});
}
function detail(id,index) {
  const q = state.quizzes.find(x => x.id === id)?.questions[index]; if (!q) return;
  openModal('Detail soal', `<div class="detail-modal"><div class="detail-tags"><span class="level ${q.level}">${q.level}</span><span class="pill draft">${esc(q.type)}</span><span class="pill draft">${q.duration} dtk</span></div>
  <h3>${esc(q.text)}</h3>${q.options.length ? `<ol type="A">${q.options.map(o => `<li class="${o === q.answer ? 'correct' : ''}">${esc(o)}</li>`).join('')}</ol>` : ''}
  <div class="answer-box"><strong>Jawaban benar</strong><p>${esc(q.answer)}</p>${q.explanation ? `<small>${esc(q.explanation)}</small>` : ''}</div>
  <div class="form-actions"><button class="outline-btn" data-action="edit-question" data-id="${id}" data-index="${index}">${icon('edit',16)} Edit soal</button></div></div>`);
}
function confirmDelete(kind,id,index) {
  openModal(kind === 'quiz' ? 'Hapus kuis?' : 'Hapus soal?', `<p class="modal-copy">Data ini akan dihapus dari tampilan contoh di browser.</p><div class="form-actions"><button class="outline-btn" data-action="close">Batal</button><button class="danger-btn" data-action="confirm-delete">Ya, hapus</button></div>`,{kind:'delete',target:kind,id,index});
}
function sessionForm(template='Speed Clash') {
  openModal('Buat sesi game', `<form class="form" data-form="session">
  ${field('Template game',`<select name="template">${options(['Speed Clash','Territory Grid'],template)}</select>`)}
  ${field('Kuis',`<select name="quiz">${quizOptions(selected)}</select>`)}
  ${field('Kelas',`<select name="class">${options(['XI IPA 2','XI IPA 1','X IPA 1'],'XI IPA 2')}</select>`)}
  <div class="form-actions"><button class="outline-btn" type="button" data-action="close">Batal</button><button class="primary-btn compact" type="submit">Simpan sesi</button></div></form>`,{kind:'session'});
}
function info(name) {
  const content = {
    sessions:['Sesi game',state.sessions.length ? state.sessions.map(s => `${s.template} · ${s.class} · ${s.quiz}`) : ['Belum ada sesi baru. Buat sesi dari Beranda Guru.']],
    classes:['Kelas & siswa',['XI IPA 2 · 32 siswa','XI IPA 1 · 31 siswa','X IPA 1 · 30 siswa']],
    reports:['Laporan',['Speed Clash · XI IPA 2 · Sesi selesai']],
    settings:['Pengaturan',['Profil guru · Rizki Guru','Mata pelajaran · Matematika','Mode tampilan · Ruang guru']],
    notifications:['Notifikasi',['Sesi selesai · Speed Clash · XI IPA 2','6 soal perlu review · Hasil impor CSV Bab 3','Smartboard terhubung · Ruang XI IPA 2']],
    tips:['Tips hari ini',['Campur level Bloom. Sisipkan 1 soal C4 tiap 3 soal C1–C2.']],
    invites:['Ajakan berbagi soal',['Guru Matematika · 30 soal Bab 2 Fungsi','Guru Fisika · Soal lintas mapel']],
    board:['Smartboard',['Ruang XI IPA 2 · Terhubung (contoh tampilan)']]
  }[name];
  if (!content) return;
  openModal(content[0],`<ul class="info-list">${content[1].map(t => `<li>${esc(t)}</li>`).join('')}</ul>${name === 'sessions' ? '<button class="primary-btn compact" data-action="session">Buat sesi game</button>' : ''}`);
  document.getElementById('sidebar')?.classList.remove('open');
}
function refreshBankResults() {
  const matches = state.quizzes.filter(q => (subject === 'Semua' || q.subject === subject) && (q.title+' '+q.subject).toLowerCase().includes(query.toLowerCase()));
  if (matches.length && !matches.some(q => q.id === selected)) { selected = matches[0].id; questionFilter = 'Semua'; questionQuery = ''; }
  document.getElementById('quiz-results').innerHTML = quizCards();
  document.getElementById('detail-results').innerHTML = matches.length ? questionTable() : '';
}
document.addEventListener('click', async event => {
  const target = event.target.closest('[data-nav],[data-action]');
  if (!target) return;
  if (target.dataset.nav) { navigate(target.dataset.nav); return; }
  const action = target.dataset.action, id = Number(target.dataset.id), index = Number(target.dataset.index);
  if (action === 'close') { modal.close(); return; }
  if (action === 'menu') {
    const open = document.getElementById('sidebar').classList.toggle('open');
    target.setAttribute('aria-expanded',String(open)); return;
  }
  if (action === 'select-quiz') {
    selected = id; questionFilter = 'Semua'; questionQuery = ''; refreshBankResults();
    document.getElementById('quiz-detail')?.scrollIntoView({behavior:'smooth',block:'nearest'}); return;
  }
  if (action === 'subject') {
    subject = target.dataset.subject;
    document.querySelectorAll('.chip').forEach(el => { const active = el.dataset.subject === subject; el.classList.toggle('chosen',active); el.setAttribute('aria-pressed',String(active)); });
    refreshBankResults(); return;
  }
  if (action === 'add-question') { questionForm(id || (page === 'home' ? (state.quizzes.find(q => q.id === 1) || state.quizzes[0]).id : selected)); return; }
  if (action === 'edit-question') { questionForm(id,index); return; }
  if (action === 'question-detail') { detail(id,index); return; }
  if (action === 'delete-question') { confirmDelete('question',id,index); return; }
  if (action === 'new-quiz') { quizForm(); return; }
  if (action === 'edit-quiz') { quizForm(id); return; }
  if (action === 'delete-quiz') {
    if (state.quizzes.length === 1) { toast('Sisakan minimal satu kuis.'); return; }
    confirmDelete('quiz',id); return;
  }
  if (action === 'confirm-delete') {
    const c = modalContext;
    try {
      if (c.target === 'quiz') await api(`/kuis/${c.id}`,{method:'DELETE'});
      else { const q=state.quizzes.find(q=>q.id===c.id)?.questions[c.index]; if(q) await api(`/soal/${q.id}`,{method:'DELETE'}); }
      await loadApiQuizzes(); modal.close(); toast(c.target === 'quiz' ? 'Kuis dihapus.' : 'Soal dihapus.');
    } catch(error) { toast(error.message||'Data gagal dihapus.'); }
    return;
  }
  if (action === 'session') { sessionForm(target.dataset.template); return; }
  if (action === 'accept') {
    const i = Number(target.dataset.index); if (!state.invites.includes(i)) state.invites.push(i);
    save(); render(); toast('Ajakan berbagi soal diterima.'); return;
  }
  info(action);
});
document.addEventListener('input', event => {
  if (event.target.id === 'quiz-search') { query = event.target.value; refreshBankResults(); }
  if (event.target.id === 'question-search') {
    questionQuery = event.target.value;
    const selection = event.target.selectionStart;
    const container = document.getElementById('detail-results');
    container.innerHTML = questionTable();
    const input = document.getElementById('question-search'); input.focus(); input.setSelectionRange(selection,selection);
  }
});
document.addEventListener('change', event => {
  if (event.target.id === 'level-filter') {
    questionFilter = event.target.value;
    document.getElementById('detail-results').innerHTML = questionTable();
    document.getElementById('level-filter').focus();
  }
  if (event.target.id === 'question-type') answerFields(event.target.value,null);
});
document.addEventListener('submit', async event => {
  const form = event.target.closest('[data-form]'); if (!form) return;
  event.preventDefault();
  const f = new FormData(form), kind = form.dataset.form, c = modalContext;
  if (kind === 'question') {
    const type = f.get('type'), opts = type === 'Pilihan ganda' ? f.getAll('option').map(v => v.trim()) : [];
    if (opts.length && (opts.some(v => !v) || new Set(opts).size !== opts.length)) { toast('Opsi jawaban harus terisi dan berbeda.'); return; }
    const answer = opts.length ? opts[Number(f.get('correct'))] : String(f.get('answer') || '').trim();
    const text = String(f.get('text') || '').trim();
    if (!text || !answer) { toast('Lengkapi teks dan jawaban soal.'); return; }
    const item = {text,answer,type,options:opts,level:f.get('level'),duration:Number(f.get('duration')),explanation:String(f.get('explanation') || '').trim(),reviewed:true};
    const qid = c.index !== null ? c.id : Number(f.get('quiz'));
    try {
      const payload=apiQuestion(item,qid);
      if(c.index!==null) await api(`/soal/${state.quizzes.find(q=>q.id===qid).questions[c.index].id}`,{method:'PUT',body:JSON.stringify({...payload,kuisId:undefined})});
      else await api('/soal',{method:'POST',body:JSON.stringify(payload)});
      selected=qid; questionFilter='Semua'; questionQuery=''; subject='Semua'; query='';
      await loadApiQuizzes(); modal.close(); toast(c.index!==null?'Soal berhasil diperbarui.':'Soal berhasil ditambahkan.');
    } catch(error) { toast(error.message||'Soal gagal disimpan.'); }
    return;
  }
  if (kind === 'quiz') {
    const title = String(f.get('title')).trim(); if (!title) return;
    const values = {judul:title,mapel:f.get('subject'),kelasSasaran:f.get('class'),status:f.get('status')==='Siap'?'siap':'draf'};
    try {
      const result=c.id?await api(`/kuis/${c.id}`,{method:'PUT',body:JSON.stringify(values)}):await api('/kuis',{method:'POST',body:JSON.stringify(values)});
      selected=c.id||result.id; subject='Semua'; query=''; questionFilter='Semua'; questionQuery='';
      await loadApiQuizzes(); modal.close(); toast('Kuis berhasil disimpan.');
    } catch(error) { toast(error.message||'Kuis gagal disimpan.'); }
    return;
  }
  if (kind === 'session') {
    const quiz = state.quizzes.find(q => q.id === Number(f.get('quiz')));
    const cls=classesData.find(item=>item.nama===f.get('class'));
    if(!quiz||!cls){toast('Kuis dan kelas harus tersedia di database.');return;}
    try { await api('/sesi',{method:'POST',body:JSON.stringify({kuisId:quiz.id,kelasId:cls.id,nama:quiz.title,template:f.get('template')==='Territory Grid'?'rebut_sawah':'speed_clash',mode:'latihan',jumlahSoal:quiz.questions.length,status:'draf'})}); modal.close(); toast('Sesi berhasil disimpan.'); }
    catch(error){toast(error.message||'Sesi gagal disimpan.');}
  }
});
export function mountDashboard() {
  app = document.getElementById('app');
  modal = document.getElementById('modal');
  modalContent = document.getElementById('modal-content');
  page = location.hash === '#bank-soal' ? 'bank' : 'home';
  render();
  loadApiQuizzes().catch(error=>toast(error.message||'Data kuis tidak dapat dimuat.'));
  api('/kelas').then(rows=>{classesData=rows||[]}).catch(error=>toast(error.message||'Data kelas tidak dapat dimuat.'));
}

