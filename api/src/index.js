import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import http from 'node:http'
import { Server } from 'socket.io'
import { pool, query } from './config/db.js'
import { errorHandler, berhasil } from './middleware/errorHandler.js'
import authRoutes from './routes/auth.routes.js'
import kuisRoutes from './routes/kuis.routes.js'
import soalRoutes from './routes/soal.routes.js'
import kelasRoutes from './routes/kelas.routes.js'
import siswaRoutes from './routes/siswa.routes.js'
import sesiRoutes from './routes/sesi.routes.js'
import laporanRoutes from './routes/laporan.routes.js'
import mobileRoutes from './routes/mobile.routes.js'
import dashboardRoutes from './routes/dashboard.routes.js'
import arenaRoutes from './routes/arena.routes.js'
import { initializeRealtime } from './realtime/index.js'

const app=express()
const server=http.createServer(app)
const allowed=(process.env.CORS_ORIGIN||'http://localhost:5173').split(',').map(value=>value.trim()).filter(Boolean)
app.use(cors({origin(origin,callback){if(!origin||allowed.includes('*')||allowed.includes(origin))return callback(null,true);callback(new Error('Origin tidak diizinkan CORS'))},credentials:false}))
app.use(express.json({limit:'1mb'}))
app.get('/',(_req,res)=>berhasil(res,{api:'/api',health:'/api/health'},'DOLAN API berjalan'))
app.get('/api/health',async(_req,res,next)=>{try{await query('SELECT 1');berhasil(res,{database:'connected'},'API siap')}catch(error){next(error)}})
app.use('/api/auth',authRoutes)
app.use('/api/kuis',kuisRoutes)
app.use('/api/soal',soalRoutes)
app.use('/api/kelas',kelasRoutes)
app.use('/api/siswa',siswaRoutes)
app.use('/api/sesi',sesiRoutes)
app.use('/api/laporan',laporanRoutes)
app.use('/api/mobile',mobileRoutes)
app.use('/api/dashboard',dashboardRoutes)
app.use('/api/arena',arenaRoutes)
app.use((_req,res)=>res.status(404).json({data:null,pesan:'Endpoint tidak ditemukan'}))
app.use(errorHandler)
const io=new Server(server,{cors:{origin:allowed.includes('*')?true:allowed,methods:['GET','POST']}})
initializeRealtime(io)
const port=Number(process.env.PORT||3000)
server.listen(port,()=>console.log(`DOLAN API berjalan di http://localhost:${port}`))
async function shutdown(){await new Promise(resolve=>server.close(resolve));await pool.end();process.exit(0)}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown)
