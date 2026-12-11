import { create } from 'zustand';
import { api } from '../services/api';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  sessionVerified: boolean;
  isVerifying: boolean;
  setAuth: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  clearSession: () => void;
  checkAuth: () => void;
  verifySession: () => Promise<boolean>;
}

export function isValidUnexpiredJwt(token: string | null): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    if (typeof payload.exp !== 'number') return false;
    // Treat token as expired if it has <= 5 seconds remaining
    return payload.exp * 1000 > Date.now() + 5000;
  } catch {
    return false;
  }
}

function parseStoredUser(): User | null {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<User> | null;
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.email !== 'string' || !parsed.role) {
      return null;
    }
    return parsed as User;
  } catch {
    return null;
  }
}

function clearStoredAuth(): void {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
}

function readInitialAuth(): { user: User | null; token: string | null; isAuthenticated: boolean } {
  const token = localStorage.getItem('token');
  const user = parseStoredUser();
  if (!isValidUnexpiredJwt(token) || !user) {
    clearStoredAuth();
    return { user: null, token: null, isAuthenticated: false };
  }
  return { user, token, isAuthenticated: true };
}

const initialAuth = readInitialAuth();
let inFlightVerify: Promise<boolean> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initialAuth.user,
  token: initialAuth.token,
  isAuthenticated: initialAuth.isAuthenticated,
  sessionVerified: false,
  isVerifying: false,

  setAuth: (user, token, refreshToken) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    localStorage.setItem('refreshToken', refreshToken);
    set({
      user,
      token,
      isAuthenticated: true,
      sessionVerified: true,
      isVerifying: false,
    });
  },

  clearSession: () => {
    clearStoredAuth();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      sessionVerified: false,
      isVerifying: false,
    });
  },

  logout: () => {
    const refreshToken = localStorage.getItem('refreshToken');
    const token = localStorage.getItem('token');
    if (token || refreshToken) {
      // Best-effort server-side refresh token revocation before clearing local storage.
      api
        .post(
          '/auth/logout',
          refreshToken ? { refreshToken } : undefined,
          token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
        )
        .catch(() => {});
    }
    get().clearSession();
  },

  checkAuth: () => {
    const next = readInitialAuth();
    set({
      token: next.token,
      user: next.user,
      isAuthenticated: next.isAuthenticated,
      sessionVerified: next.isAuthenticated ? get().sessionVerified : false,
    });
  },

  verifySession: async () => {
    const state = get();
    const storedToken = localStorage.getItem('token');
    if (!isValidUnexpiredJwt(storedToken)) {
      state.clearSession();
      return false;
    }
    if (state.sessionVerified) {
      return true;
    }
    if (inFlightVerify) {
      return inFlightVerify;
    }

    set({ isVerifying: true });
    inFlightVerify = (async () => {
      try {
        const res = await api.get('/auth/me');
        const verifiedUser = res.data?.data as User | undefined;
        const activeToken = localStorage.getItem('token');
        if (res.data?.success && verifiedUser && activeToken) {
          localStorage.setItem('user', JSON.stringify(verifiedUser));
          set({
            user: verifiedUser,
            token: activeToken,
            isAuthenticated: true,
            sessionVerified: true,
            isVerifying: false,
          });
          return true;
        }
        get().clearSession();
        return false;
      } catch {
        get().clearSession();
        return false;
      } finally {
        inFlightVerify = null;
      }
    })();

    return inFlightVerify;
  },
}));

if (typeof window !== 'undefined') {
  window.addEventListener('auth:unauthorized', () => {
    useAuthStore.getState().clearSession();
  });
}
