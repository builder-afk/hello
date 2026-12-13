import { Request, Response } from 'express';
import axios from 'axios';
import { generateTokenPair, verifyAccessToken, verifyRefreshToken } from '../utils/jwt';
import { get, set } from '../utils/hybridCache';
import { AuthResponse, GoogleUser } from '../types';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI;

function generateGuestId(): string {
  return `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export async function googleAuth(req: Request, res: Response): Promise<void> {
  try {
    const { code } = req.query;

    if (!code) {
      res.status(400).json({ success: false, message: 'Authorization code is required' });
      return;
    }

    // Check cache first (5 minute cache for auth codes)
    const cacheKey = `google_auth_${code}`;
    const cached = await get<AuthResponse>(cacheKey);
    if (cached) {
      res.status(200).json(cached);
      return;
    }

    const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
      code,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      redirect_uri: GOOGLE_REDIRECT_URI,
      grant_type: 'authorization_code',
    });

    const { access_token } = tokenResponse.data;

    const userResponse = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const googleUser: GoogleUser = userResponse.data;

    const payload = {
      userId: googleUser.id,
      email: googleUser.email,
      isGuest: false,
    };

    const tokens = generateTokenPair(payload);

    const response: AuthResponse = {
      success: true,
      user: {
        id: googleUser.id,
        email: googleUser.email,
        name: googleUser.name,
        picture: googleUser.picture,
        isGuest: false,
      },
      tokens,
    };

    // Cache the response for 5 minutes
    await set(cacheKey, response, 300);

    res.status(200).json(response);
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({ success: false, message: 'Authentication failed' });
  }
}

export async function createGuestSession(req: Request, res: Response): Promise<void> {
  try {
    const guestId = generateGuestId();
    const guestEmail = `guest_${guestId}@example.com`;

    const payload = {
      userId: guestId,
      email: guestEmail,
      isGuest: true,
    };

    const tokens = generateTokenPair(payload);

    const response: AuthResponse = {
      success: true,
      user: {
        id: guestId,
        email: guestEmail,
        isGuest: true,
      },
      tokens,
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Guest session error:', error);
    res.status(500).json({ success: false, message: 'Failed to create guest session' });
  }
}

export async function refreshToken(req: Request, res: Response): Promise<void> {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({ success: false, message: 'Refresh token is required' });
      return;
    }

    const decoded = verifyRefreshToken(refreshToken);

    const newPayload = {
      userId: decoded.userId,
      email: decoded.email,
      isGuest: decoded.isGuest,
    };

    const tokens = generateTokenPair(newPayload);

    const response: AuthResponse = {
      success: true,
      tokens,
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
}

export async function verifyToken(req: Request, res: Response): Promise<void> {
  try {
    const { token } = req.body;

    if (!token) {
      res.status(400).json({ success: false, message: 'Token is required' });
      return;
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      decoded = verifyRefreshToken(token);
    }

    res.status(200).json({
      success: true,
      user: {
        id: decoded.userId,
        email: decoded.email,
        isGuest: decoded.isGuest,
      },
    });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}
