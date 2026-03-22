import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes     from './routes/auth.js';
import videoRoutes    from './routes/videos.js';
import generateRoutes from './routes/generate.js';
import projectRoutes  from './routes/projects.js';
import exportRoutes   from './routes/export.js';

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

connectDB();

const outputDir = process.env.OUTPUT_DIR || './output';
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',').map(o => o.trim());

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());
app.use('/output', express.static(join(__dirname, 'output')));

const globalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 200,
  standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many requests — please slow down.' },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 20,
  message: { error: 'Too many auth attempts — try again later.' },
});
const genLimiter = rateLimit({
  windowMs: 60 * 1000, max: 10,
  message: { error: 'Generation rate limit reached — wait a moment.' },
});

app.use('/api/', globalLimiter);
app.use('/api/auth/', authLimiter);
app.use('/api/generate', genLimiter);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok', version: '2.0.0', timestamp: new Date().toISOString(),
    db: process.env.MONGODB_URI ? 'configured' : 'local-fallback',
    providers: {
      image: process.env.IMAGE_PROVIDER || 'dalle',
      video: process.env.VIDEO_PROVIDER || 'mock',
      voice: process.env.ELEVENLABS_API_KEY ? 'elevenlabs' : 'mock',
      storage: process.env.CLOUDINARY_CLOUD_NAME ? 'cloudinary' : 'local',
    },
  });
});

app.use('/api/auth',     authRoutes);
app.use('/api/videos',   videoRoutes);
app.use('/api',          generateRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api',          exportRoutes);

app.use((req, res) => res.status(404).json({ error: `Route ${req.method} ${req.path} not found` }));
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🎬 ShortsAI Agent v2.0 — Production SaaS`);
  console.log(`   ➜  http://localhost:${PORT}`);
  console.log(`   DB      : ${process.env.MONGODB_URI ? 'MongoDB' : 'Local JSON fallback'}`);
  console.log(`   Storage : ${process.env.CLOUDINARY_CLOUD_NAME ? 'Cloudinary' : 'Local'}`);
  console.log(`   Env     : ${process.env.NODE_ENV || 'development'}\n`);
});

export default app;
