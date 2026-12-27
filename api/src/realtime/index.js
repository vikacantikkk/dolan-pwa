import { EVENTS } from './events.js'
import { verifyToken } from '../middleware/token.js'
import { query } from '../config/db.js'

const games = new Map()
const roomOf = socket => socket.data.room
function state(code) {
  if (!games.has(code)) games.set(code,{ started:false, questionIndex:0, answers:[], revealed:false, players:new Map(), questions:[] })
  return games.get(code)
}
function safeQuestion(row, index) {
  return { nomor:index+1, soalId:row.id, teks:row.teks, opsi:row.opsi.map(o=>({id:o.id,huruf:o.huruf,teks:o.teks})), durasiDetik:row.durasi_detik }
}
export function initializeRealtime(io) {
  io.use((socket,next)=>{
    const token=verifyToken(socket.handshake.auth?.token)
    if(!token) return next(new Error('Token tidak valid'))
    socket.data.identity=token
    next()
  })
  io.on('connection',socket=>{
    socket.on(EVENTS.roomJoin,async(payload={},ack=()=>{})=>{
      try{
        const kodeRoom=String(payload.kodeRoom||'').trim()
        if(!/^\d{6}$/.test(kodeRoom)) return ack({data:null,pesan:'Kode room harus enam digit'})
        const rows=await query('SELECT id,guru_id,kelas_id,kuis_id,status FROM sesi WHERE kode_room=?',[kodeRoom])
        const sesi=rows[0]; if(!sesi)return ack({data:null,pesan:'Sesi tidak ditemukan'})
        if(!['terjadwal','berlangsung'].includes(sesi.status))return ack({data:null,pesan:'Sesi belum dibuka atau sudah selesai'})
        if(socket.data.identity.role==='guru'&&socket.data.identity.id!==sesi.guru_id)return ack({data:null,pesan:'Sesi bukan milik guru ini'})
        if(socket.data.identity.role==='siswa'){
          const siswa=await query('SELECT id,kelas_id,nama,tim_default FROM siswa WHERE id=?',[socket.data.identity.id])
          if(!siswa.length||siswa[0].kelas_id!==sesi.kelas_id)return ack({data:null,pesan:'Siswa bukan anggota kelas sesi'})
          socket.data.siswa=siswa[0]
          socket.data.sesiId=sesi.id
          await query('INSERT INTO peserta_sesi (sesi_id,siswa_id,tim,poin) VALUES (?,?,?,0) ON DUPLICATE KEY UPDATE tim=VALUES(tim)',[sesi.id,siswa[0].id,siswa[0].tim_default])
          socket.data.siswa=siswa[0]
        } else if(socket.data.identity.role!=='guru') return ack({data:null,pesan:'Peran tidak diizinkan'})
        socket.data.room=kodeRoom; socket.data.sesiId=sesi.id; socket.join(kodeRoom)
        if(socket.data.identity.role==='siswa')io.to(kodeRoom).emit(EVENTS.roomPlayerJoined,{nama:socket.data.siswa.nama,tim:socket.data.siswa.tim_default})
        ack({data:{kodeRoom,sesiId:sesi.id,role:socket.data.identity.role},pesan:'Berhasil masuk room'})
      }catch(error){ack({data:null,pesan:'Gagal masuk room'});console.error(error)}
    })
    socket.on(EVENTS.gameStart,async(payload={},ack=()=>{})=>{
      const code=roomOf(socket); if(!code||socket.data.identity.role!=='guru')return ack({data:null,pesan:'Hanya guru di dalam room dapat memulai'})
      try{
        const game=state(code)
        const sesiRows=await query('SELECT kuis_id,jumlah_soal,status FROM sesi WHERE id=? AND guru_id=?',[socket.data.sesiId,socket.data.identity.id])
        if(!sesiRows.length||!['draf','terjadwal','berlangsung'].includes(sesiRows[0].status))return ack({data:null,pesan:'Sesi tidak dapat dimulai'})
        const rows=await query('SELECT id,teks,durasi_detik,pembahasan FROM soal WHERE kuis_id=? ORDER BY id LIMIT ?',[sesiRows[0].kuis_id,Number(sesiRows[0].jumlah_soal)||10])
        const ids=rows.map(row=>row.id)
        const options=ids.length?await query(`SELECT id,soal_id,huruf,teks,is_kunci FROM opsi WHERE soal_id IN (${ids.map(()=>'?').join(',')}) ORDER BY huruf`,ids):[]
        game.questions=rows.map(soal=>({...soal,opsi:options.filter(o=>o.soal_id===soal.id)}))
        if(!game.questions.length)return ack({data:null,pesan:'Kuis belum memiliki soal'})
        game.started=true;game.questionIndex=0;game.answers=[];game.revealed=false
        await query('UPDATE sesi SET status="berlangsung",mulai_at=COALESCE(mulai_at,NOW()) WHERE id=?',[socket.data.sesiId])
        io.to(code).emit(EVENTS.questionShow,safeQuestion(game.questions[0],0))
        ack({data:{jumlahSoal:game.questions.length},pesan:'Game dimulai'})
      }catch(error){ack({data:null,pesan:'Gagal memulai game'});console.error(error)}
    })
    socket.on(EVENTS.answerSubmit,async(payload={},ack=()=>{})=>{
      const code=roomOf(socket), game=games.get(code)
      if(!game?.started||game.revealed||socket.data.identity.role!=='siswa')return ack({data:null,pesan:'Jawaban belum dapat diterima'})
      const question=game.questions[game.questionIndex]
      if(!question||Number(payload.soalId)!==question.id)return ack({data:null,pesan:'Soal tidak sesuai'})
      const option=question.opsi.find(o=>o.id===Number(payload.opsiId))
      if(!option||game.answers.some(a=>a.siswaId===socket.data.siswa.id))return ack({data:null,pesan:'Opsi tidak valid atau jawaban sudah dikirim'})
      const waktuMs=Math.max(0,Math.min(600000,Number(payload.waktuMs)||0))
      const result=await query('INSERT INTO jawaban (siswa_id,soal_id,opsi_id,sesi_id,benar,waktu_ms,yakin) VALUES (?,?,?,?,?,?,?)',[socket.data.siswa.id,question.id,option.id, socket.data.sesiId,0,waktuMs,['ragu','cukup','yakin'].includes(payload.yakin)?payload.yakin:'cukup'])
      const answer={siswaId:socket.data.siswa.id,nama:socket.data.siswa.nama,opsiId:option.id,answerId:result.insertId,waktuMs,socketId:socket.id}
      game.answers.push(answer)
      io.to(code).emit(EVENTS.answerCount,{sudah:game.answers.length,total:(await query('SELECT COUNT(*) AS n FROM siswa WHERE kelas_id=(SELECT kelas_id FROM sesi WHERE id=?)',[socket.data.sesiId]))[0].n})
      ack({data:{tersimpan:true},pesan:'Jawaban diterima'})
    })
    socket.on(EVENTS.answerReveal,async(_payload={},ack=()=>{})=>{
      const code=roomOf(socket),game=games.get(code)
      if(!game?.started||socket.data.identity.role!=='guru')return ack({data:null,pesan:'Hanya guru dapat membuka jawaban'})
      const question=game.questions[game.questionIndex]; if(!question)return ack({data:null,pesan:'Soal tidak ditemukan'})
      const key=question.opsi.find(o=>Boolean(o.is_kunci))
      game.revealed=true
      for(const answer of game.answers){
        const benar=answer.opsiId===key?.id
        const poin=benar?Math.max(100,1000-Math.floor(answer.waktuMs/100)):0
        await query('UPDATE jawaban SET benar=? WHERE id=?',[benar?1:0,answer.answerId])
        await query('UPDATE peserta_sesi SET poin=poin+? WHERE sesi_id=? AND siswa_id=?',[poin,socket.data.sesiId,answer.siswaId])
        io.to(answer.socketId).emit(EVENTS.answerResult,{benar,poin,kunci:key?.huruf,pembahasan:question.pembahasan})
      }
      const leaderboard=await query('SELECT sw.nama,p.tim,p.poin FROM peserta_sesi p JOIN siswa sw ON sw.id=p.siswa_id WHERE p.sesi_id=? ORDER BY p.poin DESC,sw.nama',[socket.data.sesiId])
      io.to(code).emit(EVENTS.leaderboardUpdate,leaderboard)
      ack({data:{kunci:key?.huruf,pembahasan:question.pembahasan},pesan:'Jawaban dibuka'})
    })
    socket.on(EVENTS.questionNext,async(_payload={},ack=()=>{})=>{
      const code=roomOf(socket),game=games.get(code)
      if(!game?.started||!game.revealed||socket.data.identity.role!=='guru')return ack({data:null,pesan:'Buka jawaban sebelum lanjut'})
      game.questionIndex++;game.answers=[];game.revealed=false
      if(game.questionIndex>=game.questions.length){
        game.started=false;await query('UPDATE sesi SET status="selesai",selesai_at=NOW() WHERE id=?',[socket.data.sesiId])
        io.to(code).emit(EVENTS.gameEnd,{juara:null,skorAkhir:[]});ack({data:null,pesan:'Game selesai'});return
      }
      io.to(code).emit(EVENTS.questionShow,safeQuestion(game.questions[game.questionIndex],game.questionIndex))
      ack({data:{nomor:game.questionIndex+1},pesan:'Soal berikutnya'})
    })
    socket.on(EVENTS.sawahPick,async(payload={},ack=()=>{})=>{
      if(socket.data.identity.role!=='siswa'||!socket.data.siswa)return ack({data:null,pesan:'Siswa harus masuk room'})
      const row=Number(payload.baris),col=Number(payload.kolom),code=roomOf(socket)
      if(!Number.isInteger(row)||row<1||row>5||!Number.isInteger(col)||col<1||col>5)return ack({data:null,pesan:'Koordinat petak harus antara 1 dan 5'})
      try{
        const sesi=await query('SELECT template,status FROM sesi WHERE id=?',[socket.data.sesiId])
        if(!sesi.length||sesi[0].template!=='rebut_sawah'||sesi[0].status!=='berlangsung')return ack({data:null,pesan:'Papan hanya aktif saat sesi Rebut Sawah berlangsung'})
        const update=await query('UPDATE petak_sawah SET tim_pemilik=? WHERE sesi_id=? AND baris=? AND kolom=? AND tim_pemilik IS NULL',[socket.data.siswa.tim_default,socket.data.sesiId,row,col])
        if(!update.affectedRows)return ack({data:null,pesan:'Petak sudah dimiliki atau tidak ditemukan'})
        const rows=await query('SELECT baris,kolom,nilai,tim_pemilik FROM petak_sawah WHERE sesi_id=? ORDER BY baris,kolom',[socket.data.sesiId])
        io.to(code).emit(EVENTS.sawahUpdate,{petak:rows,timGiliran:socket.data.siswa.tim_default})
        ack({data:{petak:rows},pesan:'Papan diperbarui'})
      }catch(error){ack({data:null,pesan:'Gagal memperbarui papan'});console.error(error)}
    })
    socket.on('disconnect',()=>{if(socket.data.room)socket.leave(socket.data.room)})
  })
}
