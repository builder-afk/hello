export interface User {
  id: string;
  email: string;
  name?: string;
  picture?: string;
  isGuest: boolean;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  tokens?: TokenPair;
  message?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  isLoading: boolean;
  login: (googleCredential: string) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}
