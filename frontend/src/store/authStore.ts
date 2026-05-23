import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState, User, ViewMode } from '@/types';
import { authService } from '@/api/services/auth.service';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      viewMode: 'User',
      isAuthenticated: false,

      login: async (username: string, password: string) => {
        try {
          const response = await authService.login(username, password);
          const { user, accessToken, refreshToken } = response;

          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', refreshToken);

          set({
            user,
            accessToken,
            refreshToken,
            isAuthenticated: true,
            viewMode: user.role === 'Admin' ? 'Admin' : 'User',
          });
        } catch (error) {
          throw error;
        }
      },

      logout: () => {
        authService.logout().catch(() => {});
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          viewMode: 'User',
        });
      },

      setTokens: (accessToken: string, refreshToken: string) => {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        set({ accessToken, refreshToken });
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
      },

      toggleViewMode: () => {
        const currentMode = get().viewMode;
        const newMode: ViewMode = currentMode === 'Admin' ? 'User' : 'Admin';
        set({ viewMode: newMode });
      },

      refreshAccessToken: async () => {
        try {
          const refreshToken = get().refreshToken;
          if (!refreshToken) throw new Error('No refresh token');

          const response = await authService.refreshToken(refreshToken);
          set({
            accessToken: response.accessToken,
            refreshToken: response.refreshToken,
          });
          localStorage.setItem('accessToken', response.accessToken);
          localStorage.setItem('refreshToken', response.refreshToken);
        } catch (error) {
          get().logout();
          throw error;
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        viewMode: state.viewMode,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
