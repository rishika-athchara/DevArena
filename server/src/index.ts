import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { authRouter } from './routes/auth.routes';
import { problemRouter } from './routes/problem.routes';
import { compilerRouter } from './routes/compiler.routes';
import { contestRouter } from './routes/contest.routes';
import { submissionRouter } from './routes/submission.routes';
import { leaderboardRouter } from './routes/leaderboard.routes';
import { adminRouter } from './routes/admin.routes';
import { managerRouter } from './routes/manager.routes';
import { courseRouter } from './routes/course.routes';
import { discussRouter } from './routes/discuss.routes';
import { checkDatabaseConnection } from './db';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Middlewares
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/api/health', async (_req, res) => {
  const dbHealth = await checkDatabaseConnection();
  res.json({
    status: 'ONLINE',
    platform: 'DevArena Platform API v2.0',
    tagline: 'Compete. Code. Conquer.',
    database: dbHealth,
    compilerEngine: process.env.JUDGE0_API_URL ? 'Judge0 CE' : 'Sandboxed Native Execution Engine',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/auth', authRouter);
app.use('/api/problems', problemRouter);
app.use('/api/compiler', compilerRouter);
app.use('/api/contests', contestRouter);
app.use('/api/submissions', submissionRouter);
app.use('/api/leaderboard', leaderboardRouter);
app.use('/api/courses', courseRouter);
app.use('/api/discussions', discussRouter);
app.use('/api/admin', adminRouter);
app.use('/api/manager', managerRouter);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found on DevArena API' });
});

// Global Error Handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled API Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

app.listen(PORT, () => {
  console.log(`🚀 DevArena Backend Server running on port ${PORT}`);
  console.log(`🔗 API Base: http://localhost:${PORT}/api`);
});

export default app;
