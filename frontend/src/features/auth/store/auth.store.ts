import { create } from 'zustand';
import type { UserSummary } from '../../../types/auth.types';
import { TokenService } from '../../../services/token.service';
import { authApiService } from '../services/auth.service';

interface AuthState {
  user: UserSummary | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  setUser: (user: UserSummary | null) => void;
  setAuth: (user: UserSummary, accessToken: string, refreshToken: string) => void;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Listen for session expiry event triggered by api client interceptor
  if (typeof window !== 'undefined') {
    window.addEventListener('auth:session-expired', () => {
      set({ user: null, isAuthenticated: false, error: 'Session expired. Please log in again.' });
    });
  }

  const cachedUser = TokenService.getUser<UserSummary>();
  const hasToken = !!TokenService.getAccessToken();

  return {
    user: cachedUser,
    isAuthenticated: hasToken && !!cachedUser,
    isLoading: false,
    error: null,

    setUser: (user) => {
      TokenService.setUser(user);
      set({ user, isAuthenticated: !!user });
    },

    setAuth: (user, accessToken, refreshToken) => {
      TokenService.setTokens(accessToken, refreshToken);
      TokenService.setUser(user);
      set({ user, isAuthenticated: true, error: null });
    },

    logout: async () => {
      try {
        await authApiService.logout();
      } catch (err) {
        console.warn('Backend logout failed or already invalid:', err);
      } finally {
        get().clearAuth();
      }
    },

    logoutAll: async () => {
      try {
        await authApiService.logoutAll();
      } catch (err) {
        console.warn('Backend logout-all failed:', err);
      } finally {
        get().clearAuth();
      }
    },

    checkAuth: async () => {
      const token = TokenService.getAccessToken();
      if (!token) {
        get().clearAuth();
        return;
      }

      set({ isLoading: true });
      try {
        const response = await authApiService.getMyProfile();
        if (response.success && response.data) {
          TokenService.setUser(response.data);
          set({ user: response.data, isAuthenticated: true, isLoading: false, error: null });
        } else {
          get().clearAuth();
        }
      } catch {
        get().clearAuth();
      } finally {
        set({ isLoading: false });
      }
    },

    clearAuth: () => {
      TokenService.clear();
      set({ user: null, isAuthenticated: false, isLoading: false });
    },
  };
});
