const makeQuestion = (text, answer, level = 'C2', options = [], explanation = '') => ({
  text, answer: String(answer), level, options, explanation,
  type: options.length ? 'Pilihan ganda' : 'Isian singkat', duration: level === 'C4' ? 45 : 30
});
const mathSeries = Array.from({length:24}, (_, i) => {
  const a = i + 2, d = (i % 4) + 2, n = (i % 6) + 4;
  const answer = a + (n - 1) * d;
  const text = i === 0 ? 'Suku ke-5 barisan aritmetika 3, 7, 11, … adalah?' : i === 1 ? 'Jumlah 10 suku pertama deret 2 + 4 + 6 + … adalah?' : `Suku ke-${n} dari barisan aritmetika dengan suku pertama ${a} dan beda ${d} adalah?`;
  const correct = i === 0 ? 19 : i === 1 ? 110 : answer;
  return {...makeQuestion(text, correct, i >= 18 ? 'C4' : i % 3 === 1 ? 'C3' : 'C2', [String(correct-2),String(correct),String(correct+2),String(correct+4)], 'Gunakan rumus suku atau jumlah deret aritmetika sesuai pertanyaan.'), reviewed:i < 18};
});
const functions = Array.from({length:30}, (_, i) => {
  const a = i % 5 + 2, b = Math.floor(i / 5) + 1, x = i % 4 + 2;
  return makeQuestion(`Jika f(x) = ${a}x + ${b}, berapakah nilai f(${x})?`, a*x+b, i >= 22 ? 'C4' : 'C3');
});
const logs = Array.from({length:12}, (_, i) => {
  const base = i % 3 + 2, power = Math.floor(i/3) + 2;
  return makeQuestion(`Tentukan nilai logaritma basis ${base} dari ${base**power}.`, power, i > 8 ? 'C4' : 'C2');
});
const bio = [
 ['Organ yang memompa darah ke seluruh tubuh adalah?', 'Jantung'],
 ['Apa fungsi utama sel darah merah?', 'Mengangkut oksigen'],
 ['Bagian rangka yang melindungi otak adalah?', 'Tulang tengkorak'],
 ['Otot yang bekerja secara sadar disebut?', 'Otot lurik'],
 ['Sendi pada siku termasuk jenis sendi apa?', 'Sendi engsel'],
 ['Apa fungsi tendon?', 'Menghubungkan otot dengan tulang'],
 ['Di bagian mana pertukaran oksigen dan karbon dioksida terjadi?', 'Alveolus'],
 ['Apa fungsi utama tulang belakang?', 'Menopang tubuh dan melindungi saraf tulang belakang'],
 ['Sel apa yang membantu pembekuan darah?', 'Trombosit'],
 ['Mengapa otot bisep dan trisep disebut antagonis?', 'Keduanya bekerja berlawanan'],
 ['Apa fungsi cairan sinovial?', 'Mengurangi gesekan pada sendi'],
 ['Apa yang terjadi pada bisep saat siku ditekuk?', 'Bisep berkontraksi'],
 ['Bagaimana tulang dan otot bekerja ketika berjalan?', 'Otot menarik tulang melalui sendi'],
 ['Apa peran sumsum tulang merah?', 'Membentuk sel darah'],
 ['Mengapa pemanasan membantu sebelum berolahraga?', 'Mempersiapkan otot dan sendi'],
 ['Apa dampak kekurangan kalsium pada tulang?', 'Kekuatan tulang dapat menurun'],
 ['Bagaimana saraf membantu gerak sadar?', 'Mengirim impuls ke otot rangka'],
 ['Mengapa tulang disebut alat gerak pasif?', 'Tulang digerakkan oleh otot']
].map(([q,a],i) => makeQuestion(q,a,i > 12 ? 'C4' : 'C2'));
const historyQuestions = [
 ['Kapan Proklamasi Kemerdekaan Indonesia dibacakan?', '17 Agustus 1945'],
 ['Siapa yang membacakan teks proklamasi?', 'Soekarno'],
 ['Di mana teks proklamasi dibacakan?', 'Jakarta'],
 ['Apa kepanjangan BPUPKI?', 'Badan Penyelidik Usaha-Usaha Persiapan Kemerdekaan Indonesia'],
 ['Siapa yang mendampingi Soekarno saat proklamasi?', 'Mohammad Hatta'],
 ['Peristiwa apa yang terjadi pada 16 Agustus 1945?', 'Peristiwa Rengasdengklok'],
 ['Apa tujuan utama pembentukan PPKI?', 'Mempersiapkan kemerdekaan Indonesia'],
 ['Mengapa proklamasi penting bagi bangsa Indonesia?', 'Menandai kemerdekaan Indonesia'],
 ['Bagaimana peran pemuda dalam persiapan proklamasi?', 'Mendesak agar kemerdekaan segera diproklamasikan']
].map(([q,a],i) => makeQuestion(q,a,i > 6 ? 'C4' : 'C2'));
export const initialQuizzes = [
 {id:1, subject:'Matematika', title:'Bab 3 · Barisan dan deret', class:'XI IPA 2', status:'Siap', questions:mathSeries},
 {id:2, subject:'Matematika', title:'Bab 2 · Fungsi', class:'XI IPA 2', status:'Siap', questions:functions},
 {id:3, subject:'Matematika', title:'Bab 1 · Eksponen dan logaritma', class:'X IPA 1', status:'Draft', questions:logs},
 {id:4, subject:'Biologi', title:'Sistem gerak manusia', class:'XI IPA 1', status:'Siap', questions:bio},
 {id:5, subject:'Sejarah', title:'Pergerakan nasional', class:'XI IPA 1', status:'Draft', questions:historyQuestions}
];