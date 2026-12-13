import { Router } from 'express';
import { googleAuth, createGuestSession, refreshToken, verifyToken } from '../controllers/authController';

const router = Router();

router.get('/google', googleAuth);
router.post('/guest', createGuestSession);
router.post('/refresh', refreshToken);
router.post('/verify', verifyToken);

export default router;
