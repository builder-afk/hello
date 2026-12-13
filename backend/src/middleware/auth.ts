import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, decodeToken } from '../utils/jwt';
import { JWTPayload } from '../types';

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'No token provided' });
      return;
    }

    const token = authHeader.substring(7);
    const decoded = verifyAccessToken(token);
    
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

export function allowGuest(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      req.user = { userId: 'guest', email: 'guest@example.com', isGuest: true };
      next();
      return;
    }

    const token = authHeader.substring(7);
    const decoded = verifyAccessToken(token);
    
    req.user = decoded;
    next();
  } catch (error) {
    req.user = { userId: 'guest', email: 'guest@example.com', isGuest: true };
    next();
  }
}

export function requireAuthenticated(req: Request, res: Response, next: NextFunction): void {
  if (req.user?.isGuest) {
    res.status(403).json({ success: false, message: 'Authentication required' });
    return;
  }
  next();
}
