import { Router } from 'express';
import { authenticate, allowGuest, requireAuthenticated } from '../middleware/auth';

const router = Router();

router.get('/profile', authenticate, requireAuthenticated, (req, res) => {
  res.json({
    success: true,
    message: 'This is a protected route',
    user: req.user,
  });
});

router.get('/public', allowGuest, (req, res) => {
  res.json({
    success: true,
    message: 'This route allows both authenticated and guest users',
    user: req.user,
  });
});

router.get('/dashboard', authenticate, (req, res) => {
  if (req.user?.isGuest) {
    res.json({
      success: true,
      message: 'Guest dashboard with limited features',
      user: req.user,
      features: ['view_public_content', 'limited_access'],
    });
  } else {
    res.json({
      success: true,
      message: 'Full authenticated dashboard',
      user: req.user,
      features: ['view_public_content', 'full_access', 'premium_features'],
    });
  }
});

export default router;
