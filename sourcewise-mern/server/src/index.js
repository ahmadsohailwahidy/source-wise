import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { login, requireAuth, ensureAdmin } from './lib/auth.js';
import api from './routes/api.js';

const app=express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({origin:process.env.CLIENT_ORIGIN || 'http://localhost:5173'}));
app.use(express.json({limit:'200kb'}));
app.get('/api/health',(_req,res)=>res.json({ok:true,db:mongoose.connection.readyState===1?'connected':'disconnected'}));
app.post('/api/auth/login', rateLimit({windowMs:15*60*1000,limit:12,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'Too many login attempts. Try again later.'}}),login);
app.use('/api',requireAuth,api);
app.use((_req,res)=>res.status(404).json({error:'Endpoint not found'}));
app.use((err,_req,res,_next)=>{
 const status=err.status || (err.name==='ValidationError'||err.name==='CastError'||err.name==='StrictModeError' ?400:500);
 if(status>=500)console.error(err);
 res.status(status).json({error:status>=500?'Internal server error':err.message});
});
try {
 if(!process.env.MONGODB_URI)throw new Error('Set MONGODB_URI in server/.env');
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});
 await ensureAdmin();
 const port=Number(process.env.PORT||5000);
 app.listen(port,()=>console.log(`SourceWise API running on port ${port}`));
} catch(e){ console.error('Startup failed:',e.message); process.exit(1); }
