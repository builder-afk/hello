import 'dotenv/config'; // must stay first: other modules read process.env when they load
import express, { Application } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import path from 'path';
import { initRedis } from './utils/redis';
import { ensureAccountTables } from './utils/accountDb';
import authRoutes from './routes/auth';
import protectedRoutes from './routes/protected';
import accountRoutes from './routes/account';
import { cacheControl, noCache } from './middleware/cache';

const app: Application = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Initialize Redis (non-blocking)
initRedis().catch((error) => {
  console.error('Redis initialization failed, using in-memory cache fallback:', error);
});

// Create the account tables up front (retried on the next account request if this fails)
ensureAccountTables()
  .then(() => console.log('Account database: connected'))
  .catch((error) => {
    console.error(`Account database: not connected (${error.message || error.code}). Check DATABASE_URL in backend/.env`);
  });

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
  origin: FRONTEND_URL,
  credentials: true,
}));

app.use(cookieParser());

// Admin portal accounts (parses its own, larger JSON bodies)
app.use('/account', noCache, accountRoutes);

// Body parsing middleware
app.use(express.json());

// Apply cache control to health endpoint (5 minute cache)
app.get('/health', cacheControl(300), (req, res) => {
  res.json({ success: true, message: 'Server is running' });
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
const SITE_ROOT = path.join(__dirname, '..', '..');
app.get('/', (_req, res) => res.sendFile(path.join(SITE_ROOT, 'index.html')));
app.get('/index.html', (_req, res) => res.sendFile(path.join(SITE_ROOT, 'index.html')));
app.use('/assets', express.static(path.join(SITE_ROOT, 'assets'), { maxAge: '7d' }));
app.use('/admin', express.static(path.join(SITE_ROOT, 'admin')));

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log(`Compression: enabled`);
  console.log(`Cache: ${process.env.REDIS_URL ? 'Redis' : 'In-memory (fallback)'}`);
});
