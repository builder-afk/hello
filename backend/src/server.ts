import './env'; // must stay first: other modules read process.env when they load
import express, { Application, NextFunction, Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import fs from 'fs';
import path from 'path';

import { initRedis } from './utils/redis';
import { ensureAccountTables } from './utils/accountDb';
import { describeDatabaseConfig, hasDatabaseConfig, healthCheck as checkDbHealth, lastDatabaseError } from './utils/dbPool';
import authRoutes from './routes/auth';
import protectedRoutes from './routes/protected';
import accountRoutes from './routes/account';
import { cacheControl, noCache } from './middleware/cache';

const app: Application = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL;

app.set('trust proxy', 1);

if (!process.env.VERCEL) {
  // Initialize Redis (non-blocking; skips when REDIS_URL is not set)
  initRedis().catch((error) => {
    console.warn('Redis initialization failed, using in-memory cache fallback:', error?.message || error);
  });

  // Create the account tables up front when DB env vars are configured (retried on the next account request)
  if (hasDatabaseConfig()) {
    ensureAccountTables()
      .then(() => console.log('Account database (Supabase/PostgreSQL): connected'))
      .catch((error) => {
        console.error(
          `Account database: not connected (${error.message || error.code || 'connection failed'}). Check DATABASE_URL in backend/.env`
        );
      });
  } else {
    console.warn('Account database: DATABASE_URL is not set. Configure Supabase DATABASE_URL in backend/.env or environment variables.');
  }
}

// Compression middleware - compresses responses with gzip/brotli
app.use(compression({
  filter: (req, res) => {
    // Don't compress if client explicitly says no
    if (req.headers['x-no-compression']) {
      return false;
    }
    // Use compression's default filter
    return compression.filter(req, res);
  },
  threshold: 1024, // Only compress responses > 1KB
  level: 6, // Compression level (1-9, 6 is default balance)
}));

// CORS configuration
app.use(cors({
  origin: FRONTEND_URL ? FRONTEND_URL.split(',').map((origin) => origin.trim()) : true,
  credentials: true,
}));

app.use(cookieParser());

// Admin portal accounts (parses its own, larger JSON bodies)
app.use('/account', noCache, accountRoutes);

// Body parsing middleware
app.use(express.json());

// Apply cache control to health endpoint (5 minute cache)
app.get('/health', cacheControl(300), (_req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

// Database health check (Supabase / PostgreSQL)
app.get('/health/db', noCache, async (_req, res) => {
  if (!hasDatabaseConfig()) {
    res.status(503).json({
      success: false,
      database: 'unconfigured',
      message: 'Supabase DATABASE_URL is not configured.',
    });
    return;
  }

  const healthy = await checkDbHealth();
  if (!healthy) {
    res.status(503).json({
      success: false,
      database: 'disconnected',
      message: 'Failed to reach Supabase/PostgreSQL database.',
      errorCode: lastDatabaseError,
      config: describeDatabaseConfig(),
    });
    return;
  }

  res.json({ success: true, database: 'connected' });
});

// Cache statistics endpoint (for monitoring)
app.get('/cache/stats', async (req, res) => {
  try {
    const { getStats } = await import('./utils/hybridCache');
    const stats = await getStats();
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get cache stats' });
  }
});

// Auth routes (no caching for security)
app.use('/auth', noCache, authRoutes);

// Protected routes (no caching for personalized data)
app.use('/api', noCache, protectedRoutes);

// The website and admin portal. Only these paths are public: the project root also holds .env files
const SITE_ROOT =
  [
    path.join(__dirname, '..', '..', 'public'),
    path.join(__dirname, '..', '..'),
    path.join(__dirname, '..'),
    process.cwd(),
  ].find((dir) => fs.existsSync(path.join(dir, 'index.html'))) || path.join(__dirname, '..', '..');

const sendIndex = (_req: Request, res: Response) => {
  const indexPath = path.join(SITE_ROOT, 'index.html');
  if (!fs.existsSync(indexPath)) {
    res.status(404).json({ success: false, message: 'Site assets not found.' });
    return;
  }
  res.sendFile(indexPath);
};

app.get('/', sendIndex);
app.get('/index.html', sendIndex);
app.use('/assets', express.static(path.join(SITE_ROOT, 'assets'), { maxAge: '7d' }));
app.use('/admin', express.static(path.join(SITE_ROOT, 'admin')));

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled server error:', err);
  if (!res.headersSent) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, (err?: Error) => {
    if (err) {
      console.error('Failed to start server:', err.message);
      process.exit(1);
    }
    console.log(`Server is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('Compression: enabled');
    console.log(`Cache: ${process.env.REDIS_URL ? 'Redis' : 'In-memory (fallback)'}`);
  });
}

export default app;
