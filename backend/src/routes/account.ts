import express, { NextFunction, Request, Response, Router } from 'express';
import { ensureAccountTables } from '../utils/accountDb';
import { hasDatabaseConfig } from '../utils/dbPool';
import {
  changePassword,
  getWorkspace,
  login,
  logout,
  me,
  requireAccount,
  saveWorkspace,
  signup,
  updateProfile,
} from '../controllers/accountController';

const router = Router();

router.use(express.json({ limit: '5mb' }));

router.use(async (_req, res, next) => {
  if (!hasDatabaseConfig()) {
    res.status(503).json({
      success: false,
      message: 'Database is not configured. Set DATABASE_URL in backend/.env or environment variables.',
    });
    return;
  }
  try {
    await ensureAccountTables();
  } catch {
    res.status(503).json({ success: false, message: 'The account database is not connected. Try again shortly.' });
    return;
  }
  next();
});

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', requireAccount, me);
router.put('/profile', requireAccount, updateProfile);
router.post('/password', requireAccount, changePassword);
router.get('/data', requireAccount, getWorkspace);
router.put('/data', requireAccount, saveWorkspace);

router.use((err: { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status && err.status < 500 ? err.status : 500;
  if (status === 500) console.error('Account error:', err);
  res.status(status).json({ success: false, message: status === 413 ? 'Too much data to save.' : 'Something went wrong.' });
});

export default router;
