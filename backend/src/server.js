import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { connectDB, getDbStatus } from './config/db.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/error.js';

import path from 'path';
import { fileURLToPath } from 'url';

// Route Imports
import authRoutes from './routes/authRoutes.js';
import syllabusRoutes from './routes/syllabusRoutes.js';
import plannerRoutes from './routes/plannerRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import gamificationRoutes from './routes/gamificationRoutes.js';
import classroomRoutes from './routes/classroomRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS policy'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Apply rate limiting to API routes
app.use('/api/', apiLimiter);

// Health Check Endpoint
app.get('/api/v1/health', (req, res) => {
  const dbStatus = getDbStatus();
  res.status(200).json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'PREPTALK AI Study Planner & Leaderboard Backend',
    database: dbStatus
  });
});

// Mount API Route Endpoints
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/syllabus', syllabusRoutes);
app.use('/api/v1/planner', plannerRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/test', aiRoutes); // PRD alias for test generation and submission
app.use('/api/v1/gamification', gamificationRoutes);
app.use('/api/v1/classroom', classroomRoutes);
app.use('/api/v1/teacher', classroomRoutes); // PRD alias
app.use('/api/v1/notifications', notificationRoutes);

// Root welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to PREPTALK AI Study Planner & Leaderboard API',
    docs: '/api/v1/health',
    version: '1.0.0'
  });
});

// Global Error Handler
app.use(errorHandler);

// Start Server after connecting to Database
const startServer = async () => {
  await connectDB();

  return new Promise((resolve, reject) => {
    const server = app.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(`🚀 PREPTALK AI Server listening on http://localhost:${PORT}`);
      console.log(`📡 API Health Check: http://localhost:${PORT}/api/v1/health`);
      console.log(`=======================================================`);
      resolve(server);
    });

    // Handle port-in-use gracefully — must be on the server instance, not the promise
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`[Server] ⚠️  Port ${PORT} is already in use.`);
        console.warn(`[Server]    → Kill the existing process and retry, or set a different PORT in .env`);
        console.warn(`[Server]    → Quick fix: run:  npx kill-port ${PORT}`);
        process.exit(1);
      } else {
        reject(err);
      }
    });
  });
};

if (process.env.NODE_ENV !== 'test') {
  startServer().catch(err => {
    console.error('[Server] Fatal startup error:', err);
    process.exit(1);
  });
}

export default app;
