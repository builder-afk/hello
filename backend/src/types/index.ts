export interface JWTPayload {
  userId: string;
  email: string;
  isGuest: boolean;
  iat?: number;
  exp?: number;
}

export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  success: boolean;
  user?: {
    id: string;
    email: string;
    name?: string;
    picture?: string;
    isGuest: boolean;
  };
  tokens?: TokenPair;
  message?: string;
}
